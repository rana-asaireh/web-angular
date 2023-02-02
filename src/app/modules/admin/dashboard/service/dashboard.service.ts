import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { TranslateFieldService } from '@shared/services/translations/translate-field.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import {
	AnalysisItem,
	ApplicationDetails,
	ApplicationDetailsList,
	AverageNumbers,
	DashboardTableRow,
	FunnelAnalytics,
	JobAnalysis,
	JobPostsCount,
	Percentage,
	SearchKeyWords,
	StagesElasticResponse,
	StageAggregationBucket,
	DelayedVacanciesElastic,
	DelayedVacancy,
	MonthlyData,
	MonthlyDataElastic,
	JobPostDataElastic,
	JobApplicationDataElastic,
} from '@shared/models/dashboard-data.model';
import { FormGroup } from '@angular/forms';
import { yearMonthDay } from '@shared/utilities/dates';
import { JobPostList } from '@shared/models/job-post-item.model';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { DashboardModalComponent } from '@shared/components/dashboard-modal/dashboard-modal.component';
import { LANGUAGE } from '@shared/constants/website-settings';
import { AgePipe } from '@shared/pipes/age.pipe';
import { DecimalPipe } from '@angular/common';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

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
				} else {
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
	): Observable<JobPostList> {
		return this.http.get<JobPostList>(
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
				header: 'dashboard.candidate_name',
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

	mapApplicationsToDashboardColumns(applications: ApplicationDetails[]): DashboardTableRow[] {
		const currentLang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN;
		return applications.map((applicant: ApplicationDetails) => {
			return {
				ref_number: applicant.jobseeker.job_seeker_sequential_id,
				candidate_name: applicant.jobseeker.full_name,
				candidate_email: applicant.jobseeker.email,
				years_of_experience: applicant.jobseeker.years_of_experience,
				nationality: applicant.nationality?.[currentLang]?.job_post,
				gender: applicant.gender?.[currentLang]?.job_post,
				age: applicant.jobseeker.date_of_birth
					? this.agePipe.transform(applicant.jobseeker.date_of_birth + '')
					: '',
				mobile_number: applicant.jobseeker.mobile_number,
				highest_education: applicant.highest_education?.[currentLang]?.job_post,
				job_title: applicant.job_title,
				candidate_profile: {
					isButton: true,
					icon: 'visibility',
					clicked: () => {
						window.open(`/admin/talent-acquisition/candidate-search/profile/${applicant.jobseeker._id}`);
					},
				},
			};
		});
	}

	getApplicationsDetails(
		params: { [key: string]: string | number | boolean },
		dashboardFilterQueryString: string,
	): Observable<ApplicationDetailsList> {
		return this.http.get<ApplicationDetailsList>(
			`${apiPaths.dashboard.getApplicationsDetails}?${dashboardFilterQueryString}`,
			{ params },
		);
	}
	getJobPostData(query: any): Observable<JobPostDataElastic> {
		return this.http.get<JobPostDataElastic>(`${apiPaths.dashboard.getJobPostData}?${query}`);
	}

	getJobApplicationData(query: any): Observable<JobApplicationDataElastic> {
		return this.http.get<JobApplicationDataElastic>(`${apiPaths.dashboard.getJobApplicationData}?${query}`);
	}
	// getJobApplicationData(query: any): Observable<MonthlyData[]> {
	// 	return this.http.get<MonthlyDataElastic>(`${apiPaths.dashboard.getJobApplicationData}?${query}`).pipe(
	// 		map(data => {
	// 			return data.buckets;
	// 		}),
	// 	);
	// }

	getJobPostingStats(query: any): Observable<MonthlyData[]> {
		return this.http.get<MonthlyDataElastic>(`${apiPaths.dashboard.JobPostingStats}?${query}`).pipe(
			map(data => {
				return data.buckets;
			}),
		);
	}

	getJobPostCount(query: any): Observable<JobPostsCount> {
		return this.http.get<JobPostsCount>(`${apiPaths.dashboard.JobPostCount}?${query}`);
	}

	getJobApplicationPercentages(query: any): Observable<Percentage> {
		return this.http.get<Percentage>(`${apiPaths.dashboard.JobApplicationPercentages}?${query}`);
	}

	getTotalKeywordSearch(query: any): Observable<SearchKeyWords> {
		return this.http.get<SearchKeyWords>(`${apiPaths.dashboard.TotalKeywordSearch}?${query}`);
	}

	getDelayedVacancies(query: any): Observable<DelayedVacancy[]> {
		return this.http.get<DelayedVacanciesElastic>(`${apiPaths.dashboard.DelayedVacancies}?${query}`).pipe(
			map(data => {
				return data.buckets.filter(delayedVacancy => {
					delayedVacancy.doc_count;
				});
			}),
		);
	}

	getAverageNumber(query: any): Observable<AverageNumbers> {
		return this.http.get<AverageNumbers>(`${apiPaths.dashboard.AverageNumber}?${query}`).pipe(
			map((data: any) => {
				if (!isNaN(Number(data?.days_to_hire))) {
					data.days_to_hire =
						new DecimalPipe('en-Us').transform(data.days_to_hire, NUMBER_ROUND_2_DIGITS) || '';
				}
				return data;
			}),
		);
	}

	getJobAnalysis(query: any): Observable<JobAnalysis> {
		return this.http.get<JobAnalysis>(`${apiPaths.dashboard.JobAnalysis}?${query}`);
	}
	getApplicantsByCountryDetails(query: any): Observable<any> {
		return this.http.get(`${apiPaths.dashboard.getApplicantsByCountryDetails.replace('/{id}', '')}?${query}`);
	}
}
