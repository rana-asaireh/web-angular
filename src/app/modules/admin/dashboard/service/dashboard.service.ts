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
	DashboardRejectedOffersList,
} from '@shared/models/dashboard-data.model';
import { FormGroup } from '@angular/forms';
import { yearMonthDay } from '@shared/utilities/dates';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { DashboardModalComponent } from '@v2/dashboard-v2/components/shared-analytics/dashboard-modal/dashboard-modal.component';
import { LANGUAGE } from '@shared/constants/website-settings';
import { AgePipe } from '@shared/pipes/age.pipe';
import { DecimalPipe, formatDate } from '@angular/common';
import { DEFAULT_DATE_FORMAT, NUMBER_ROUND_2_DIGITS, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ElasticResponse, Hit } from '@shared/models/elastic.model';
import { downloadFile } from '@shared/utilities/download-file';
import { DropdownItem } from '@shared/models/dropdown-list-item.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { getAlpha } from '@shared/utilities/url';

@Injectable({
	providedIn: 'root',
})
export class DashboardService {
	showApplicationsByHiringManager = false;

	constructor(
		private http: HttpClient,
		private translateFieldService: TranslateFieldService,
		private currentUserService: CurrentUserService,
		private modalRefrance: NgbModal,
		private agePipe: AgePipe,
		private toastService: ToastService,
		private translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
	) {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.showApplicationsByHiringManager = data.show_applications_by_hiring_manager;
		});
	}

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
	//event: { id: string; input?: Input }
	exportToExcel(data: {
		path: string;
		params: { [key: string]: string | number };
		dashboardFilterQueryString: string;
	}): Observable<any> {
		return this.http.get<any>(`${data.path}?${data.dashboardFilterQueryString}`, { params: data.params });
	}

	openJobApplicationsModal(title: string): NgbModalRef {
		const modal = this.modalRefrance.open(DashboardModalComponent, {
			modalDialogClass: 'modal-w-full',
			centered: true,
		});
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
			{
				header: 'dashboard.application_details',
				key: 'application_details',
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
				application_details: {
					isButton: true,
					icon: 'visibility',
					clicked: () => {
						this.hiringManagerPermission(applicant?._source?.job_post?._id, applicant?._id);
					},
				},
				candidate_profile: {
					isButton: true,
					icon: 'visibility',
					clicked: () => {
						window.open(
							`${getAlpha()}/admin/talent-acquisition/candidate-search/profile/${
								applicant?._source?.jobseeker._id
							}`,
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
	}): Observable<DashboardRejectedOffersList> {
		return this.http
			.get<DashboardRejectedOffersList>(`${apiPaths.dashboard.getRjectedOffers}?${dashboardFilterQueryString}`, {
				params,
			})
			.pipe(
				map(data => {
					return data;
				}),
			);
	}
	openRejectedOffersModal(): NgbModalRef {
		const modal = this.modalRefrance.open(DashboardModalComponent, {
			modalDialogClass: 'modal-w-full',
			centered: true,
		});
		modal.componentInstance.title = 'dashboard.rejected_offers';
		modal.componentInstance.searchLabel = 'dashboard.search_by_job_title_v2';
		modal.componentInstance.searchKey = 'job_title';
		modal.componentInstance.isShowJobTitleInput = true;
		modal.componentInstance.isShowSearchInput = false;
		modal.componentInstance.path = apiPaths.dashboard.exportRjectedOffersToExcel;

		modal.componentInstance.inputsFilterSchema = [
			{
				config: { hideTopLabel: true },
				key: 'rejection_date_from',
				label: 'fields_list.rejection_date_from',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'rejection_date_to',
				label: 'fields_list.rejection_date_to',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
			{
				key: 'active',
				label: 'fields_list.active_offers',
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				config: {
					labelClasses: 'font-weight-bold mx-1',
					hideTopLabel: true,
					isSwitch: true,
					switchSize: 'sm',
				},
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

	mapRejectedOffersToDashboardColumns(rejectedOffersData: DashboardRejectedOffersList): DashboardTableRow[] {
		const currentLang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN;

		return rejectedOffersData.docs.map(rejectedOfferData => {
			const isRejectedByApprovers = !rejectedOfferData?.approved_by_approvers;

			return {
				job_number: rejectedOfferData?.job_number,
				job_title: rejectedOfferData?.translations?.[currentLang]?.title || rejectedOfferData?.job_title,
				country: rejectedOfferData?.country?.translations?.[currentLang]?.job_post,
				city: rejectedOfferData?.city
					?.map((city: DropdownItem) => city.translations?.[currentLang]?.job_post)
					?.join(','),
				org_structure: rejectedOfferData?.org_structure,
				ref_number: rejectedOfferData?.reference_number,
				candidate_name: rejectedOfferData?.candidate_name,
				candidate_email: rejectedOfferData?.candidate_email,
				rejected_by:
					(isRejectedByApprovers
						? rejectedOfferData?.approvers?.action_by?.full_name
						: rejectedOfferData?.candidate_name) || '',
				rejection_date: formatDate(
					(isRejectedByApprovers
						? rejectedOfferData?.approvers?.action_at
						: rejectedOfferData?.approved_by_jobseeker.action_at) || '',
					DEFAULT_DATE_FORMAT,
					'en-US',
				),
				rejection_reason:
					(isRejectedByApprovers
						? rejectedOfferData?.approvers?.reason?.slice(
								rejectedOfferData?.approvers?.reason?.lastIndexOf('reason:') + 7,
						  )
						: rejectedOfferData.approved_by_jobseeker?.reason) || '',
				shared_offer: {
					isButton: true,
					icon: 'file_download',
					clicked: () => {
						downloadFile(
							apiPaths.files.getFile.replace(
								'{file_key}',
								encodeURIComponent(rejectedOfferData.offer_file),
							),
							rejectedOfferData.offer_file,
						);
					},
				},
			};
		});
	}

	hiringManagerPermission(job_id: number = 0, applicant_id: string = '') {
		if (
			!this.currentUserService.isSuperAdmin() &&
			!this.currentUserService.isHiringManager() &&
			!this.currentUserService.isRecruiter()
		) {
			this.toastService.show(
				this.translateService.instant('dashboard.you_are_not_authorized_to_see_the_application_details'),
				{
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			return;
		}
		if (
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_SHOW_PROFILE) ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isRecruiter()
		) {
			window.open(`/admin/talent-acquisition/application-details/${applicant_id}`);
		} else if (this.showApplicationsByHiringManager && this.currentUserService.isHiringManager()) {
			window.open(`/admin/talent-acquisition/application/${job_id}`);
		} else {
			window.open(`admin/man-power-plan/published-jobs`);
		}
	}
}
