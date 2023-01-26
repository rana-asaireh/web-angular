import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { TranslateFieldService } from '@shared/services/translations/translate-field.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import {
	AnalysisItem,
	ApplicationDetails,
	ApplicationDetailsList,
	DashboardTableRow,
	StageCount,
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

	getAdvancedFiltersData(query: any): Observable<any> {
		// const lang = this.currentUserService.getCurrentLanguage().toUpperCase();
		//  this.http.get(`${apiPaths.dashboard.advancedFilters}?${query}`).pipe(
		// 	map((data: any) => {
		// 		data.percentages?.forEach((item: any) => {
		// 			this.translateItem(item, lang);
		// 		});
		// 		return data;
		// 	}),
		// ).subscribe(data =>{
		// 	console.log(data)
		// });

		return combineLatest([
			this.getJobApplicationsStats(query),
			this.getJobPostingStats(query),
			this.getJobPostCount(query),
			this.getJobApplicationPercentages(query),
			this.getTotalKeywordSearch(query),
			this.getDelayedVacancies(query),
			this.getAverageNumber(query),
			this.getStagesCount({ stage_template: '' }, query).pipe(
				map((data: any) => {
					return { stage_count: data };
				}),
			),
			this.getFunnelAnalytics(query),
			this.getJobAnalysis(query),
		]).pipe(
			map((data: any[]) => {
				let oneForAllData = {};
				data.forEach((item: any[]) => {
					oneForAllData = { ...oneForAllData, ...item };
				});
				console.log(oneForAllData);
				return oneForAllData;
			}),
		);

		// return {
		// 	jobApplicationsStats: this.getJobApplicationsStats(query),
		// 	jobPostingStats: this.getJobPostingStats(query),
		// 	jobPostCount: this.getJobPostCount(query),
		// 	jobApplicationPercentages: this.getJobApplicationPercentages(query),
		// 	totalKeywordSearch: this.getTotalKeywordSearch(query),
		// 	delayedVacancies: this.getDelayedVacancies(query),
		// 	averageNumber: this.getAverageNumber(query),
		// };
	}

	getAnalyticsDetails(data: any): Observable<any> {
		return this.http.get(
			`${apiPaths.dashboard[data.api].replace('{id}', data?.id)}?${data.query ? data.query + '&' : ''}page=${
				data.page || 1
			}`,
		);
	}

	getFunnelAnalytics(query: string): Observable<AnalysisItem> {
		const lang = this.currentUserService?.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN;
		return this.http.get<AnalysisItem>(`${apiPaths.dashboard.funnelAnalytics}?${query}`).pipe(
			map((data: AnalysisItem) => {
				this.translateItem(data, lang);
				return data;
			}),
		);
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

	getStagesCount(params: { stage_template?: string }, query: string): Observable<StageCount[]> {
		return this.http
			.get<StageCount[]>(apiPaths.dashboard.getStagesCount + '?' + query, { params })
			.pipe(
				map((stagesCount: StageCount[]) => {
					const currentLang = this.currentUserService?.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN;
					stagesCount.forEach(stageCount => {
						if (stageCount.translations?.[currentLang]?.name) {
							stageCount.name = stageCount.translations[currentLang].name;
						}
					});
					return stagesCount;
				}),
			);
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

	getJobApplicationsStats(query: any): Observable<any> {
		return this.http.get(`${apiPaths.dashboard.JobApplicationsStats}?${query}`);
	}

	getJobPostingStats(query: any): Observable<any> {
		return this.http.get(`${apiPaths.dashboard.JobPostingStats}?${query}`);
	}

	getJobPostCount(query: any): Observable<any> {
		return this.http.get(`${apiPaths.dashboard.JobPostCount}?${query}`);
	}

	getJobApplicationPercentages(query: any): Observable<any> {
		return this.http.get(`${apiPaths.dashboard.JobApplicationPercentages}?${query}`).pipe(
			map((data: any) => {
				const lang = this.currentUserService.getCurrentLanguage().toUpperCase();
				data.percentages?.forEach((item: any) => {
					this.translateItem(item, lang);
				});
				return data;
			}),
		);
	}

	getTotalKeywordSearch(query: any): Observable<any> {
		return this.http.get(`${apiPaths.dashboard.TotalKeywordSearch}?${query}`);
	}

	getDelayedVacancies(query: any): Observable<any> {
		return this.http.get(`${apiPaths.dashboard.DelayedVacancies}?${query}`);
	}

	getAverageNumber(query: any): Observable<any> {
		return this.http.get(`${apiPaths.dashboard.AverageNumber}?${query}`).pipe(
			map((data: any) => {
				if (!isNaN(Number(data?.days_to_hire))) {
					data.days_to_hire =
						new DecimalPipe('en-Us').transform(data.days_to_hire, NUMBER_ROUND_2_DIGITS) || '';
				}
				return data;
			}),
		);
	}

	getJobAnalysis(query: any): Observable<any> {
		return this.http.get(`${apiPaths.dashboard.JobAnalysis}?${query}`);
	}
	getApplicantsByCountryDetails(query: any): Observable<any> {
		return this.http.get(`${apiPaths.dashboard.getApplicantsByCountryDetails.replace('/{id}', '')}?${query}`);
	}
}
