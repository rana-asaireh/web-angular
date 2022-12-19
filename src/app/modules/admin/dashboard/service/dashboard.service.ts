import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { TranslateFieldService } from '@shared/services/translations/translate-field.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { AnalysisItem, ApplicationDetailsList, StageCount } from '@shared/models/dashboard-data.model';
import { FormGroup } from '@angular/forms';
import { yearMonthDay } from '@shared/utilities/dates';
import { JobPostList } from '@shared/models/job-post-item.model';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { DashboardModalComponent } from '@shared/components/dashboard-modal/dashboard-modal.component';

@Injectable({
	providedIn: 'root',
})
export class DashboardService {
	constructor(
		private http: HttpClient,
		private translateFieldService: TranslateFieldService,
		private currentUserService: CurrentUserService,
		private modalRefrance: NgbModal,
	) {}

	getAdvancedFiltersData(query: any): Observable<any> {
		const lang = this.currentUserService.getCurrentLanguage().toUpperCase();
		return this.http.get(`${apiPaths.dashboard.advancedFilters}?${query}`).pipe(
			map((data: any) => {
				data.percentages?.forEach((item: any) => {
					this.translateItem(item, lang);
				});
				return data;
			}),
		);
	}

	getAnalyticsDetails(data: any): Observable<any> {
		return this.http.get(
			`${apiPaths.dashboard[data.api].replace('{id}', data?.id)}?${data.query ? data.query + '&' : ''}page=${
				data.page || 1
			}`,
		);
	}

	getFunnelAnalytics(query: string): Observable<AnalysisItem> {
		const lang = this.currentUserService?.getCurrentLanguage()?.toUpperCase() || 'EN';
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
					const currentLang = this.currentUserService?.getCurrentLanguage()?.toUpperCase() || 'EN';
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
			'dashboard.ref_number',
			'dashboard.candidate_name',
			'dashboard.candidate_email',
			'dashboard.years_of_expierence',
			'dashboard.nationality',
			'dashboard.gender',
			'dashboard.age',
			'dashboard.phone_number',
			'dashboard.highest_education',
			'dashboard.job_title',
			'dashboard.candidate_profile',
		];
		return modal;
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
}
