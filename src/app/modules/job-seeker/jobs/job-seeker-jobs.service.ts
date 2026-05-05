import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Hit, PublicJobsListElasticResponse } from '@shared/models/elastic.model';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { City } from '@shared/models/countries-and-cities.model';
import { JobPostGETModel, JobPosts, PreferablePopulatedLanguage } from '@shared/models/job-post.model';
import { LANGUAGE } from '@shared/constants/website-settings';
import { yearMonthDay } from '@shared/utilities/dates';
import { TranslateService } from '@ngx-translate/core';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { PluralTranslatePipe } from '@shared/pipes/plural-translate.pipe';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SocialButtonsComponent } from '@shared/components/social-buttons/social-buttons.component';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { Router } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { decodeHtmlEntities } from '@shared/utilities/string';

@Injectable({
	providedIn: 'root',
})
export class JobSeekerJobsService {
	mainInfoList: any[] = [];
	optionsList: any[] = [];
	currentLanguage = '';

	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
		private modalService: NgbModal,
		private getFieldTranslation: getFieldTranslationPipe,
		private router: Router,
	) {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	/**
	 * get all jobs items
	 * @return Observable
	 */
	getJobsList(params: any): Observable<JobPosts> {
		return this.http
			.get<JobPosts>(`${apiPaths.jobSeeker.jobPost}`, { params })
			.pipe(
				map((data: JobPosts) => {
					if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
						data.docs?.forEach((jobPost: JobPostGETModel) => {
							translateDropDownField(jobPost.extra_details?.job_country);
							jobPost.extra_details?.job_city?.forEach((jobCity: City) => {
								translateDropDownField(jobCity);
							});
						});
					}
					return data;
				}),
			);
	}
	/**
	 * get all jobs items
	 * @return Observable
	 */
	getPublicJobsList(params = {}): Observable<PublicJobsListElasticResponse> {
		params = {
			...params,
			lang: this.currentUserService.getCurrentLanguage(),
		};
		return this.http
			.get<PublicJobsListElasticResponse>(`${apiPaths.jobSeeker.publicJobPost}`, { params })
			.pipe(
				map((data: PublicJobsListElasticResponse) => {
					if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
						data.hits?.hits?.forEach((hit: Hit) => {
							translateDropDownField(hit._source.extra_details?.experience_level);
							translateDropDownField(hit._source.extra_details?.job_country);
							hit._source?.extra_details?.job_city?.forEach((jobCity: City) => {
								translateDropDownField(jobCity);
							});
							translateDropDownField(hit._source.extra_details?.sector);
						});
					}
					return data;
				}),
			);
	}

	/**
	 * get job details
	 * @return Observable
	 */
	getJobDetails(id: string | null): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.jobDetails.replace('{id}', id as string)}`).pipe(
			map((details: any) => {
				return details;
			}),
		);
	}

	/**
	 * apply for job
	 * @return Observable
	 */
	applyForJob(payload: {
		job_post: string | null;
		questionnaires?: { _id: string; name: string; questions: DynamicInput[] }[];
		source?: string;
	}): Observable<{ _id: string }> {
		return this.http.post<{ _id: string }>(apiPaths.jobSeeker.applyForJob, payload).pipe(
			map(details => {
				return details;
			}),
		);
	}

	createApplicationPaymentInvoice({
		payload,
	}: {
		payload: {
			job_post: string | null;
			questionnaires?: { _id: string; name: string; questions: DynamicInput[] }[];
			source?: string;
		};
	}): Observable<{ url: string }> {
		return this.http.post<{ url: string }>(apiPaths.jobSeeker.createApplicationPaymentInvoice, payload);
	}

	resetMainInfoArray(): void {
		this.mainInfoList = [];
	}

	getTranslatedValue(data: DropdownListItem): string {
		return data?.translations?.[this.currentLanguage]?.job_post || data?.job_post;
	}
	getTranslatedJobSeekerValue(data: DropdownListItem): string {
		return data?.translations?.[this.currentLanguage]?.job_seeker || data?.job_seeker || '';
	}

	// generate main info formatted array
	generateMainInfoData(name: string, extraDetails: any, preferable: any): any {
		const pluralTranslate = new PluralTranslatePipe(this.currentUserService);
		const comma = this.translateService.instant('others.comma_v4');

		if (
			name === 'years_of_experience' &&
			extraDetails?.years_of_experience_from &&
			extraDetails?.years_of_experience_to
		) {
			this.mainInfoList.push({
				label: name,
				value: `${extraDetails?.years_of_experience_from} -
					${this.translateService.instant(pluralTranslate.transform('nouns.year', extraDetails?.years_of_experience_to), {
						count: extraDetails?.years_of_experience_to,
					})}`,
			});
		} else if (
			name === 'monthly_salary_range' &&
			extraDetails?.expected_monthly_salary_from &&
			extraDetails?.expected_monthly_salary_to
		) {
			this.mainInfoList.push({
				label: name,
				value: `(${decodeHtmlEntities({
					str: extraDetails?.salary_currency?.abbreviation || '',
				})}) ${extraDetails?.expected_monthly_salary_from} - ${extraDetails?.expected_monthly_salary_to}`,
				extraValue: extraDetails?.converted_expected_monthly_salary_from
					? `(${decodeHtmlEntities({ str: extraDetails?.converted_currency || '' })}) ${
							extraDetails?.converted_expected_monthly_salary_from
					  } - ${extraDetails?.converted_expected_monthly_salary_to}`
					: null,
			});
		} else if (name === 'languages' && preferable?.languages?.length) {
			this.mainInfoList.push({
				label: name,
				value: preferable.languages
					.map(({ language }: PreferablePopulatedLanguage) => {
						return this.getTranslatedValue(language);
					})
					.join(comma),
			});
		} else if (name === 'gender' || (name === 'marital_status' && preferable[name]?.job_post)) {
			this.mainInfoList.push({
				label: name,
				value: this.getTranslatedValue(preferable[name]),
			});
		} else if (name === 'driving_license') {
			this.mainInfoList.push({
				label: name,
				value: preferable[name],
			});
		} else if (name === 'joining_date') {
			this.mainInfoList.push({
				label: name,
				value: extraDetails?.joining_date || null,
			});
		} else {
			this.mainInfoList.push({
				label: name,
				value: this.getTranslatedValue(extraDetails[name]),
			});
		}
		return this.mainInfoList;
	}

	/**
	 * get list of main job info cards
	 * @return Observable
	 */
	getMainInfoList(): Promise<any> {
		return new Promise(resolve => {
			resolve(this.mainInfoList);
		});
	}

	// fill options list of drop down
	fillDropDownOption(listArray: any): Promise<any> {
		this.optionsList = [];
		return new Promise(resolve => {
			listArray.map((item: any) => {
				this.optionsList.push({
					id: item._id,
					name: item.job_seeker,
				});
				resolve(this.optionsList);
			});
		});
	}

	/**
	 * withdraw job application
	 * @return Observable
	 */
	withdrawJobApplication(id: string): Observable<any> {
		return this.http.delete(apiPaths.jobSeeker.withdrawJobApplication.replace('{id}', id));
	}

	updateJobSeekerJoiningDate(params: { joining_date: Date | undefined; offerId: string | '' }): Observable<any> {
		return this.http
			.put(apiPaths.jobSeeker.updateJobSeekerJoiningDate.replace('{id}', params.offerId), {
				joining_date: yearMonthDay(params.joining_date),
			})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	openSocialSharePopup({ event, jobPostId }: { event: MouseEvent; jobPostId: string }): void {
		event.stopPropagation();
		const modal = this.modalService.open(SocialButtonsComponent, { size: 'lg' });
		modal.componentInstance.jobPostId = jobPostId;
		modal.componentInstance.url = window.location.origin + '/jobs/details/' + jobPostId;
		modal.result.then(() => {}).catch(() => {});
	}

	getOrgStructureUnitsName({ jobPost }: { jobPost: JobPostGETModel }): string {
		const hiddenUnits = new Set(jobPost.hidden_fields?.org_structure_units || []);

		const orgStructureUnits =
			jobPost.basic_details?.org_structure_units
				?.filter(({ _id }) => hiddenUnits.has(_id))
				.map(unit => this.getFieldTranslation.transform(unit)?.trim()) || [];

		return orgStructureUnits.join(this.translateService.instant('others.comma_v4'));
	}

	navigateToJobDetails({ jobPostId }: { jobPostId: string }): void {
		this.router.navigateByUrl(`/jobs/details/${jobPostId}`);
	}

	shouldDisplayReferredCandidates(): boolean {
		return !!(
			this.websiteSettingsService.getWebsiteSettings()?.show_referred_candidates_from_candidate_side &&
			this.currentUserService.getUserData()?.user?.is_internal
		);
	}
}
