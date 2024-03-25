import { Injectable } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { DashboardModalComponent } from './components/shared-analytics/dashboard-modal/dashboard-modal.component';
import { Observable, Subject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { ElasticResponse, Hit } from '@shared/models/elastic.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { AgePipe } from '@shared/pipes/age.pipe';
import { DashboardRejectedOffersList, DashboardTableRow, JobsTitlesList } from '@shared/models/dashboard-data.model';
import { DASHBOARD_JOB_STATUS } from '@shared/constants/jobs';
import { DropdownItem } from '@shared/models/dropdown-list-item.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { formatDate } from '@angular/common';
import { map, takeUntil } from 'rxjs/operators';
import { downloadFile } from '@shared/utilities/download-file';
import { DEFAULT_DATE_FORMAT, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { getAlpha } from '@shared/utilities/url';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class DashboardV2Service {
	constructor(
		private modalReference: NgbModal,
		private currentUserService: CurrentUserService,
		private http: HttpClient,
		private agePipe: AgePipe,
		private toastService: ToastService,
		private translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
	) {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.showApplicationsByHiringManager = data.show_applications_by_hiring_manager;
		});
	}
	allData?: any;
	allDataObservable$ = new Subject();
	showApplicationsByHiringManager = false;
	isDestroyed = new Subject();
	openJobApplicationsModal(title: string): NgbModalRef {
		const modal = this.modalReference.open(DashboardModalComponent, {
			modalDialogClass: 'modal-w-full',
			centered: true,
		});
		modal.componentInstance.title = title;
		modal.componentInstance.searchPlaceholder = 'dashboard.search_by_email_v1';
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
		modal.componentInstance.loading = false;
		return modal;
	}
	getJobsDetails(status: string, params: { [key: string]: string | number }): Observable<ElasticResponse> {
		return this.http.get<ElasticResponse>(`${apiPaths.dashboard.getJobDetails.replace('{status}', status)}`, {
			params,
		});
	}
	getApplicationsDetails(params: { [key: string]: string | number | boolean }): Observable<ElasticResponse> {
		return this.http.get<ElasticResponse>(`${apiPaths.dashboard.getApplicationsDetails}`, { params });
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
					icon: 'ri-eye-fill',
					clicked: () => {
						window.open(
							`${getAlpha()}/admin/talent-acquisition/candidate-search/profile/${
								applicant?._source?.jobseeker._id
							}`,
						);
					},
				},
				application_details: {
					isButton: true,
					icon: 'ri-eye-fill',
					clicked: () => {
						this.hiringManagerPermission(applicant?._source?.job_post?._id, applicant?._id);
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
			window.open(`${getAlpha()}/admin/talent-acquisition/application-details/${applicant_id}`);
		} else if (this.showApplicationsByHiringManager && this.currentUserService.isHiringManager()) {
			window.open(`${getAlpha()}/admin/talent-acquisition/application/${job_id}`);
		} else {
			window.open(`${getAlpha()}/admin/man-power-plan/published-jobs`);
		}
	}
	mapJobsDetailsToDashboardColumns(jobsDetails: ElasticResponse): DashboardTableRow[] {
		const currentLang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN;
		return jobsDetails.hits.hits.map((data: Hit) => {
			const numberOfVacancies = data._source.basic_details.number_of_vacancies;
			return {
				job_number: data._source.job_post_number,
				job_title: data._source.basic_details.title,
				country: data._source.extra_details?.job_country?.translations?.[currentLang]?.job_post,
				city: data._source.extra_details?.job_city
					?.map((city: DropdownItem) => city.translations?.[currentLang]?.job_post)
					?.join(','),
				org_structure: data._source.basic_details.org_structure?.name,
				number_of_vacancies: numberOfVacancies,
				number_of_open_vacancies: Math.max(0, numberOfVacancies - data._source.closed_vacancies),
				salary_range:
					data._source.extra_details?.expected_monthly_salary_from !== undefined
						? data._source.extra_details?.expected_monthly_salary_from +
						  ' - ' +
						  data._source.extra_details?.expected_monthly_salary_to
						: '',
				job_details: {
					isButton: true,
					icon: 'ri-eye-fill',
					clicked: () => {
						window.open(`${getAlpha()}/jobs/details/${data._id}`);
					},
				},
			};
		});
	}

	openJobDetailsModal(title: string): NgbModalRef {
		const modal = this.modalReference.open(DashboardModalComponent, {
			modalDialogClass: 'modal-w-full',
			centered: true,
		});
		modal.componentInstance.title = `dashboard.${title}_jobs${title === 'canceled' ? '_v1' : ''}`;
		modal.componentInstance.searchPlaceholder = 'dashboard.search_by_job_title_v2';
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
				header: 'dashboard.number_of_vacancies',
				key: 'number_of_vacancies',
			},
			...(DASHBOARD_JOB_STATUS.PUBLISHED_ACTIVE === title
				? [
						{
							header: 'dashboard.number_of_open_vacancies',
							key: 'number_of_open_vacancies',
						},
				  ]
				: []),

			{
				header: 'dashboard.salary_range',
				key: 'salary_range',
			},
			{
				header: 'dashboard.job_details',
				key: 'job_details',
			},
		];
		modal.componentInstance.loading = false;
		return modal;
	}

	//event: { id: string; input?: Input }
	exportToExcel(data: { path: string; params: { [key: string]: string | number } }): Observable<any> {
		return this.http.get<any>(`${data.path}`, { params: data.params });
	}

	prepareApi = {
		call: ({ filterParams, sectionsParams }: { filterParams: any; sectionsParams: any }) => {
			this.templateApi(apiPaths.dashboard.getJobPostData, {
				...filterParams,
				...sectionsParams.vacancyAnalysisParams,
				...sectionsParams.jobsByCountriesAndCities,
			});
			this.templateApi(apiPaths.dashboard.getJobApplicationData, filterParams);
			this.templateApi(
				apiPaths.dashboard.jobVsApplications,
				{ ...filterParams, ...sectionsParams.jobsVsApplicationsParams },
				'jobs_vs_applications',
			);
			this.templateApi(apiPaths.dashboard.TotalKeywordSearch, filterParams);
			this.templateApi(
				apiPaths.dashboard.currentHiringStatus,
				{ ...filterParams, ...sectionsParams.currentHiringStatusParams },
				'current_hiring_status',
			);
			this.templateApi(
				apiPaths.dashboard.funnelAnalytics,
				{ ...filterParams, ...sectionsParams.funnelAnalytics },
				'funnel_analytics',
			);
			this.templateApi(apiPaths.dashboard.recruitmentPath, filterParams, 'recruitment_process');
			this.templateApi(apiPaths.dashboard.jobPostSearch, filterParams, 'job_post_search');
			this.templateApi(
				apiPaths.dashboard.recruitmentConversions,
				{ ...filterParams, ...sectionsParams.recruitmentConversions, limit: '3' },
				'recruitment_conversions',
			);
			this.templateApi(apiPaths.admin.jobPosting.getStatuses, undefined, 'job_status');
			this.templateApi(apiPaths.admin.stagesBuilder.templates.list, undefined, 'template_list');
		},
		callJobRequisitionsApis: () => {
			this.templateApi(apiPaths.dashboard.getJobPostData);
			this.templateApi(apiPaths.dashboard.jobRequisitions.budgetedVacancies);
			this.templateApi(apiPaths.dashboard.jobRequisitions.vacancieStats);
			this.templateApi(apiPaths.dashboard.jobRequisitions.requisitionCalculation, {}, 'requisitionCalculation');
		},
	};

	templateApi(url: string, params?: { [key: string]: string | string[] }, wantedKey?: string): void {
		this.http
			.get(url, { params })
			.pipe(takeUntil(this.isDestroyed))
			.subscribe(data => {
				if (wantedKey) {
					this.allData = { ...this.allData, [wantedKey]: data };
				} else {
					this.allData = { ...this.allData, ...data };
				}
				this.allDataObservable$.next(this.allData);
			});
	}
	openRejectedOffersModal(): NgbModalRef {
		const modal = this.modalReference.open(DashboardModalComponent, {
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
				placeholder: 'fields_list.rejection_date_from',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'rejection_date_to',
				placeholder: 'fields_list.rejection_date_to',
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

	getRejectedOffersData({
		params,
	}: {
		params: { [key: string]: string | number };
	}): Observable<DashboardRejectedOffersList> {
		return this.http
			.get<DashboardRejectedOffersList>(`${apiPaths.dashboard.getRjectedOffers}`, {
				params,
			})
			.pipe(
				map(data => {
					return data;
				}),
			);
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
					icon: 'ri-download-fill',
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

	getRecruitmentConversionsList(params: any): Observable<any> {
		return this.http.get(apiPaths.dashboard.recruitmentConversions, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getTopKeywordsSearchedList(params: any): Observable<any> {
		return this.http.get(apiPaths.dashboard.TotalKeywordSearch, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getVacancyAnalysisList(params: any): Observable<any> {
		return this.http.get(apiPaths.dashboard.vacanciesAnalysis, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getJobstitles(params: { [key in string]: string | boolean }): Observable<JobsTitlesList> {
		return this.http
			.get<JobsTitlesList>(apiPaths.dashboard.jobstitles, { params })
			.pipe(
				map(data => {
					return data;
				}),
			);
	}

	destroyApiCall(): void {
		this.isDestroyed.next(true);
	}

	prepareAnalyticsDashboardCss(permissions: { [key: string]: boolean }): { [key: string]: string } {
		const dashboardCss: { [key: string]: string } = {};
		const funnelRecruitementCounter =
			+permissions[ADMIN_ROLES.DASHBOARD_VIEW_RECRUITMENT_FUNNEL] +
			+permissions[ADMIN_ROLES.DASHBOARD_VIEW_RECRUITMENT_METRICS] +
			+permissions[ADMIN_ROLES.DASHBOARD_VIEW_LENGTH_OF_RECRUITMENT_PROCESS];
		dashboardCss.funnelRecruitement =
			funnelRecruitementCounter === 1
				? 'col-12 px-2'
				: funnelRecruitementCounter === 2
				? 'col-12 col-lg-6 px-2'
				: '';
		const funnelJobs =
			+permissions[ADMIN_ROLES.DASHBOARD_VIEW_RECENTLY_ADDED_JOBS] +
			+permissions[ADMIN_ROLES.DASHBOARD_VIEW_EXPIRED_JOBS] +
			+permissions[ADMIN_ROLES.DASHBOARD_VIEW_SOON_TO_EXPIRE_JOBS];
		dashboardCss.funnelJobs = funnelJobs === 1 ? 'col-12 px-2' : funnelJobs === 2 ? 'col-12 col-xxl-6 px-2' : '';
		const jobsByCountriesAndCitiesSectionCounter =
			+permissions[ADMIN_ROLES.DASHBOARD_VIEW_JOBS_BY_COUNTRIES_AND_CITIES] +
			+permissions[ADMIN_ROLES.DASHBOARD_VIEW_ACTIVITIES];
		dashboardCss.jobsByCountriesAndCities = jobsByCountriesAndCitiesSectionCounter === 1 ? 'col-12 px-2' : '';
		const vacancyStatsSectionsCounter =
			+permissions[ADMIN_ROLES.DASHBOARD_VIEW_PUBLISHED_JOBS_BREAKDOWN_AND_ACTIVE_JOBS_AGEING] +
			+permissions[ADMIN_ROLES.DASHBOARD_VIEW_ACTIVE_VACANCIES_BREAKDOWN_AND_VACANCY_ANALYSIS] +
			+permissions[ADMIN_ROLES.DASHBOARD_VIEW_EXPIRED_JOBS_STATUS_AND_CANDIDATE_SEARCHES];
		dashboardCss.vacancyStats =
			vacancyStatsSectionsCounter === 1
				? 'col-12 px-2'
				: vacancyStatsSectionsCounter === 2
				? 'col-12 col-xl-6 px-2'
				: '';
		dashboardCss.jobDetails = !permissions[ADMIN_ROLES.DASHBOARD_VIEW_REJECTED_OFFERS]
			? 'd-flex flex-column no-gutters col-12 row-gap-2'
			: '';
		dashboardCss.rejectedOffers = !permissions[ADMIN_ROLES.DASHBOARD_VIEW_JOBS_DETAILS]
			? 'd-flex flex-column col-12 row-gap-2'
			: '';

		return dashboardCss;
	}
}
