import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { TranslateFieldService } from '@shared/services/translations/translate-field.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import {
	AnalysisItem,
	DashboardTableRow,
	FunnelAnalytics,
	SearchKeyWords,
	StagesElasticResponse,
	StageAggregationBucket,
	MonthlyData,
	MonthlyDataElastic,
	JobPostDataElastic,
	JobApplicationDataElastic,
} from '@shared/models/dashboard-data.model';
import { FormGroup } from '@angular/forms';
import { yearMonthDay } from '@shared/utilities/dates';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { DashboardModalComponent } from '@shared/components/dashboard-modal/dashboard-modal.component';
import { LANGUAGE } from '@shared/constants/website-settings';
import { AgePipe } from '@shared/pipes/age.pipe';
import { DecimalPipe, formatDate } from '@angular/common';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { ElasticResponse, Hit } from '@shared/models/elastic.model';
import { JobOffer } from '@shared/models/applicant';
import { downloadFile } from '@shared/utilities/download-file';
import { DropdownItem } from '@shared/models/dropdown-list-item.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Injectable({
	providedIn: 'root',
})
export class DashboardService {
	constructor(
		private http: HttpClient,
		private translateFieldService: TranslateFieldService,
		private currentUserService: CurrentUserService,
		private modalRefrance: NgbModal,
		private agePipe: AgePipe,
	) {}

	getAnalyticsDetails(data: any): Observable<any> {
		return this.http.get(
			`${apiPaths.dashboard[data.api].replace('{id}', data?.id)}?${data.query ? data.query + '&' : ''}page=${
				data.page || 1
			}`,
		);
	}

	getFunnelAnalytics(query: string): Observable<FunnelAnalytics[]> {
		return this.http.get<StagesElasticResponse>(`${apiPaths.dashboard.funnelAnalytics}?${query}`).pipe(
			map((data: StagesElasticResponse) => {
				return this.formatStages(data).sort((a, b) => {
					return (a.order || 0) - (b.order || 0);
				});
			}),
		);
	}

	formatStages(data: StagesElasticResponse): FunnelAnalytics[] {
		const formatedStages: FunnelAnalytics[] = [
			{ total_applications: data.total, name: 'Number Of Applications', order: -1 },
		];
		data?.stages?.current_stage?.buckets?.forEach((bucket: StageAggregationBucket) => {
			formatedStages.push({
				_id: bucket.key,
				name: bucket.value.buckets[0].key,
				count: bucket.doc_count,
				percentage: (bucket.doc_count / data.total) * 100,
				order: bucket.order || 0,
			});
		});
		if (formatedStages.length === 1) {
			return [];
		}
		return formatedStages;
	}

	translateItem(item: AnalysisItem, lang: string): void {
		item.name = this.translateFieldService.translateField(item as any, 'name');
		if (Array.isArray(item.values)) {
			item.values?.forEach((value: any) => {
				value.name = value.name[lang]?.job_post
					? value.name[lang].job_post
					: value.name[lang]?.name
					? value.name[lang]?.name
					: value.name.AR;
			});
		}
	}

	generateQueryString(formGroup?: FormGroup): URLSearchParams {
		const queryString = new URLSearchParams();
		if (!formGroup) {
			return queryString;
		}
		if (formGroup.value.posted_from) {
			formGroup.value.posted_from = yearMonthDay(formGroup.value.posted_from);
		}
		if (formGroup.value.posted_to) {
			formGroup.value.posted_to = yearMonthDay(formGroup.value.posted_to);
		}

		for (const key of Object.keys(formGroup.value)) {
			if (
				(Array.isArray(formGroup.value[key]) && formGroup.value[key].length) ||
				(!Array.isArray(formGroup.value[key]) && formGroup.value[key])
			) {
				if (key === 'org_structure_units') {
					Object.values(formGroup.value[key]).forEach((levelId: any) => {
						if (levelId) {
							queryString.append(key, levelId);
						}
					});
				} else if (key !== 'application_stage_template') {
					queryString.set(key, formGroup.value[key]);
				}
			}
		}
		return queryString;
	}

	getJobsDetails(
		status: string,
		params: { [key: string]: string | number },
		dashboardFilterQueryString: string,
	): Observable<ElasticResponse> {
		return this.http.get<ElasticResponse>(
			`${apiPaths.dashboard.getJobDetails.replace('{status}', status)}?${dashboardFilterQueryString}`,
			{
				params,
			},
		);
	}

	openJobApplicationsModal(title: string): NgbModalRef {
		const modal = this.modalRefrance.open(DashboardModalComponent, { size: 'xl', centered: true });
		modal.componentInstance.title = title;
		modal.componentInstance.searchLabel = 'dashboard.search_by_email';
		modal.componentInstance.columns = [
			{
				header: 'dashboard.ref_number',
				key: 'ref_number',
			},
			{
				header: 'dashboard.candidate_name_v2',
				key: 'candidate_name',
			},
			{
				header: 'dashboard.candidate_email',
				key: 'candidate_email',
			},
			{
				header: 'dashboard.years_of_experience',
				key: 'years_of_experience',
			},
			{
				header: 'dashboard.nationality',
				key: 'nationality',
			},
			{
				header: 'dashboard.gender',
				key: 'gender',
			},
			{
				header: 'dashboard.age',
				key: 'age',
			},
			{
				header: 'dashboard.phone_number',
				key: 'mobile_number',
			},
			{
				header: 'dashboard.highest_education',
				key: 'highest_education',
			},
			{
				header: 'dashboard.job_title',
				key: 'job_title',
			},
			{
				header: 'dashboard.candidate_profile',
				key: 'candidate_profile',
			},
		];
		return modal;
	}

	mapApplicationsToDashboardColumns(applications: ElasticResponse): DashboardTableRow[] {
		const currentLang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN;
		return applications.hits.hits.map((applicant: Hit) => {
			return {
				ref_number: applicant?._source?.jobseeker?.job_seeker_sequential_id,
				candidate_name: applicant?._source?.jobseeker?.full_name,
				candidate_email: applicant?._source?.jobseeker?.email,
				years_of_experience: applicant?._source?.jobseeker?.years_of_experience,
				nationality: applicant?._source?.jobseeker.nationality?.translations?.[currentLang]?.job_post,
				gender: applicant?._source?.jobseeker?.gender?.translations?.[currentLang]?.job_post,
				age: applicant?._source?.jobseeker?.date_of_birth
					? this.agePipe.transform(applicant?._source?.jobseeker?.date_of_birth + '')
					: '',
				mobile_number: applicant?._source?.jobseeker?.mobile_number,
				highest_education:
					applicant?._source?.jobseeker?.highest_education?.translations?.[currentLang]?.job_post,
				job_title: applicant?._source?.job_post?.basic_details?.title,
				candidate_profile: {
					isButton: true,
					icon: 'visibility',
					clicked: () => {
						window.open(
							`/admin/talent-acquisition/candidate-search/profile/${applicant?._source?.jobseeker._id}`,
						);
					},
				},
			};
		});
	}

	getApplicationsDetails(
		params: { [key: string]: string | number | boolean },
		dashboardFilterQueryString: string,
	): Observable<ElasticResponse> {
		return this.http.get<ElasticResponse>(
			`${apiPaths.dashboard.getApplicationsDetails}?${dashboardFilterQueryString}`,
			{ params },
		);
	}

	getJobPostData(query: any): Observable<JobPostDataElastic> {
		return this.http.get<JobPostDataElastic>(`${apiPaths.dashboard.getJobPostData}?${query}`).pipe(
			map(data => {
				data.delayed_vacancies = data.delayed_vacancies.filter(vacancy => {
					return vacancy?.doc_count;
				});
				return data;
			}),
		);
	}

	getJobApplicationData(query: any): Observable<JobApplicationDataElastic> {
		return this.http.get<JobApplicationDataElastic>(`${apiPaths.dashboard.getJobApplicationData}?${query}`).pipe(
			map(data => {
				data.days_to_hire = !isNaN(Number(data?.days_to_hire))
					? new DecimalPipe('en-Us').transform(data.days_to_hire, NUMBER_ROUND_2_DIGITS) || 'N/A'
					: 'N/A';
				return data;
			}),
		);
	}

	getJobPostingStats(query: any): Observable<MonthlyData[]> {
		return this.http.get<MonthlyDataElastic>(`${apiPaths.dashboard.JobPostingStats}?${query}`).pipe(
			map(data => {
				return data.buckets;
			}),
		);
	}

	getTotalKeywordSearch(query: any): Observable<SearchKeyWords> {
		return this.http.get<SearchKeyWords>(`${apiPaths.dashboard.TotalKeywordSearch}?${query}`);
	}

	getApplicantsByCountryDetails(query: any): Observable<any> {
		return this.http.get(`${apiPaths.dashboard.getApplicantsByCountryDetails.replace('/{id}', '')}?${query}`);
	}

	getRejectedOffersData({
		dashboardFilterQueryString,
		params,
	}: {
		dashboardFilterQueryString: string;
		params: { [key: string]: string | number };
	}): Observable<ElasticResponse> {
		return this.http
			.get<ElasticResponse>(`${apiPaths.dashboard.getRjectedOffers}?${dashboardFilterQueryString}`, { params })
			.pipe(
				map(data => {
					return data;
				}),
			);
	}
	openRejectedOffersModal(): NgbModalRef {
		const modal = this.modalRefrance.open(DashboardModalComponent, { size: 'xl', centered: true });
		modal.componentInstance.title = 'dashboard.rejected_offers';
		modal.componentInstance.searchLabel = 'dashboard.search_by_job_title_v2';
		modal.componentInstance.searchKey = 'job_title';

		modal.componentInstance.inputsFilterSchema = [
			{
				config: { hideTopLabel: true },
				key: 'rejection_date_from',
				label: 'fields_list.rejection_date_from_v2',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'rejection_date_to',
				label: 'fields_list.rejection_date_to_v2',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
		];
		modal.componentInstance.columns = [
			{
				header: 'dashboard.job_number',
				key: 'job_number',
			},
			{
				header: 'dashboard.job_title',
				key: 'job_title',
			},
			{
				header: 'dashboard.country_v2',
				key: 'country',
			},
			{
				header: 'dashboard.city',
				key: 'city',
			},
			{
				header: 'dashboard.org_structure',
				key: 'org_structure',
			},
			{
				header: 'dashboard.candidate_name_v2',
				key: 'candidate_name',
			},
			{
				header: 'dashboard.ref_number',
				key: 'ref_number',
			},

			{
				header: 'dashboard.candidate_email',
				key: 'candidate_email',
			},
			{
				header: 'dashboard.shared_offer_v2',
				key: 'shared_offer',
			},
			{
				header: 'dashboard.rejected_by_v2',
				key: 'rejected_by',
			},
			{
				header: 'dashboard.rejection_date',
				key: 'rejection_date',
			},
			{
				header: 'dashboard.rejection_reason',
				key: 'rejection_reason',
			},
		];
		return modal;
	}

	mapRejectedOffersToDashboardColumns(rejectedOffersData: ElasticResponse): DashboardTableRow[] {
		const currentLang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN;

		return rejectedOffersData.hits.hits.map((rejectedOfferData: Hit) => {
			const rejectedOfferDataSource = rejectedOfferData?._source;
			const activeOffer = rejectedOfferDataSource?.job_offers?.find(
				(offer: JobOffer) => offer.active_offer,
			) as JobOffer;
			const rejectedApprover = activeOffer?.approvers?.find(approver => !approver.approved);
			return {
				job_number: rejectedOfferDataSource?.job_post?.job_post_number,
				job_title: rejectedOfferDataSource?.job_post?.basic_details?.title,
				country:
					rejectedOfferDataSource?.job_post?.extra_details?.job_country?.translations?.[currentLang]
						?.job_post,
				city: rejectedOfferDataSource?.job_post?.extra_details?.job_city
					?.map((city: DropdownItem) => city.translations?.[currentLang]?.job_post)
					?.join(','),
				org_structure: rejectedOfferDataSource?.job_post?.basic_details.org_structure?.name,
				ref_number: rejectedOfferDataSource?.jobseeker?.job_seeker_sequential_id,
				candidate_name: rejectedOfferDataSource?.jobseeker?.full_name,
				candidate_email: rejectedOfferDataSource?.jobseeker?.email,
				rejected_by:
					(rejectedApprover
						? rejectedApprover?.action_by?.full_name
						: rejectedOfferDataSource?.jobseeker?.full_name) || '',
				rejection_date: formatDate(
					rejectedApprover?.action_at || activeOffer.approved_by_jobseeker.action_at || '',
					'dd MMM, yyyy',
					'en-US',
				),
				rejection_reason:
					(rejectedApprover ? rejectedApprover?.reason : activeOffer.approved_by_jobseeker?.reason) || '',
				shared_offer: {
					isButton: true,
					icon: 'file_download',
					clicked: () => {
						downloadFile(
							apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(activeOffer.offer_file)),
							activeOffer.offer_file,
						);
					},
				},
			};
		});
	}
}
