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
import {
	DashboardOffersList,
	DashboardTableRow,
	JobSourcingItem,
	JobsTitlesList,
	LastStageJobsResponse,
} from '@shared/models/dashboard-data.model';
import { DASHBOARD_JOB_SECTIONS, DASHBOARD_JOB_STATUS } from '@shared/constants/jobs';
import { DropdownItem } from '@shared/models/dropdown-list-item.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { map, takeUntil } from 'rxjs/operators';
import {
	DEFAULT_DATE_FORMAT,
	DEFAULT_DATE_TIME_FORMAT,
	SHARED_ITEM_STATUS,
	EMPTY_DASH_LABEL,
	STATUS,
	TOAST_DEFAULT_DELAY,
	ALL_OPTIONS_ID,
} from '@shared/constants/general';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { getLastStageColumnsSchema } from '@v2/dashboard-v2/schemas/last-stage-columns-schema';
import { JOB_SOURCING_DATA } from '@shared/constants/dashboard';
import { SocialMediaSettings } from '@shared/models/social-media-settings';
import { FilesService } from '@shared/services/files.service';
import { formatNumberForCurrentLanguage } from '@shared/utilities/convertNumberToWords';
import { UsersService } from '@modules/admin/users/services/users.service';
import { Admin, JobPostGETModel } from '@shared/models/job-post.model';
import { STAGE_ORDER } from '@shared/constants/stages';
import { Applicant } from '@shared/models/applicant';
import { TIMEZONE_UTC } from '@shared/constants/dates';
import { SharedOffersModel } from '@shared/models/shared-offers.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { USER_TYPES } from '@shared/constants/users';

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
		private localizedDatePipe: LocalizedDatePipe,
		private getFieldTranslation: getFieldTranslationPipe,
		private filesService: FilesService,
		private usersService: UsersService,
	) {
		this.loadWebsiteSettings();
	}

	loadWebsiteSettings(): void {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.showApplicationsByHiringManager = websiteSettings?.show_applications_by_hiring_manager;
		this.numberOfDecimalDigits = websiteSettings?.number_of_decimals_digits_for_benefits || 0;
	}

	allData?: any;
	allDataObservable$ = new Subject();
	showApplicationsByHiringManager = false;
	isDestroyed = new Subject();
	lastStageStatusSchema = getLastStageColumnsSchema();
	currentLang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN;
	numberOfDecimalDigits = 0;
	fullNamePipe = new FullNamePipe();
	openJobApplicationsModal({ title, order = -1 }: { title: string; order?: number }): NgbModalRef {
		const modal = this.modalReference.open(DashboardModalComponent, {
			modalDialogClass: 'modal-w-full',
			centered: true,
		});
		const isSuccessfulStage = order === STAGE_ORDER.SUCCESSFUL;
		const isUnsuccessfulStage = order === STAGE_ORDER.UNSUCCESSFUL;
		modal.componentInstance.title = title;
		modal.componentInstance.searchPlaceholder = 'dashboard.search_by_email_name_and_id_and_job_title';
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
				header: 'dashboard.personal_email',
				key: 'personal_email',
			},
			{
				header: 'dashboard.candidate_joining_date',
				key: 'joining_date',
			},
			{
				header: 'dashboard.remaining_days',
				key: 'remaining_days',
			},

			{
				header: 'dashboard.induction',
				key: 'induction',
			},
			{
				header: 'dashboard.unit',
				key: 'unit',
			},
			{
				header: 'dashboard.grade',
				key: 'grade',
			},
			{
				header: 'dashboard.company',
				key: 'company_name',
			},
			{
				header: 'dashboard.direct_manager',
				key: 'hiring_manager',
			},

			...(isUnsuccessfulStage
				? [
						{
							header: 'dashboard.rejection_reason',
							key: 'rejection_reason',
						},
						{
							header: 'dashboard.caused_by',
							key: 'caused_by',
						},
						{
							header: 'dashboard.rejected_by_v2',
							key: 'rejected_by',
						},
				  ]
				: []),

			...(isSuccessfulStage
				? [
						{
							header: 'dashboard.sign_offer_date',
							key: 'sign_offer_date',
						},
						{
							header: 'dashboard.interview_date',
							key: 'interview_date',
						},
				  ]
				: []),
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
				header: 'dashboard.job_creation_date',
				key: 'creation_date',
			},
			{
				header: 'dashboard.job_expiration_date',
				key: 'expiration_date',
			},
			{
				header: 'dashboard.job_id',
				key: 'job_number',
			},
			...(isSuccessfulStage
				? [
						{
							header: 'dashboard.job_code',
							key: 'job_code',
						},
				  ]
				: []),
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
		const { company_name } = this.websiteSettingsService.getWebsiteSettings() || {};
		return applications.hits.hits.map((applicant: Hit) => {
			const applicantData = applicant?._source;
			const jobseeker = applicantData?.jobseeker;
			const jobPost = applicantData?.job_post;
			const interview = applicantData?.interview;
			const { current_stage } = applicantData || {};
			const { stage } = current_stage || {};
			const stageName = stage?.translations?.[this.currentLang]?.name || stage?.name || '';
			const isSuccessfulStage = stage?.order === STAGE_ORDER.SUCCESSFUL;
			const isUnsuccessfulStage = stage?.order === STAGE_ORDER.UNSUCCESSFUL;
			const { causedBy, rejectedBy, rejectionReason } = isUnsuccessfulStage
				? this.getUnsuccessfulStageMetadata({ applicant: applicantData })
				: {
						causedBy: EMPTY_DASH_LABEL,
						rejectedBy: EMPTY_DASH_LABEL,
						rejectionReason: EMPTY_DASH_LABEL,
				  };
			return {
				ref_number: jobseeker?.jssi,
				candidate_name: jobseeker?.full_name,
				candidate_email: jobseeker?.email,
				unit:
					applicantData?.last_level?.last_unit?.translation?.[this.currentLang].name ||
					applicantData?.last_level?.last_unit?.name ||
					'',
				grade: this.getLastSalaryScaleUnit({ jobPost }),
				induction: this.getInductionDate({ jobApplication: applicantData }),
				remaining_days: this.getRemainingDaysFromJoiningDate({ jobApplication: applicantData }),
				personal_email:
					jobseeker?.internal_database_fields?.additional_info?.employee_email || jobseeker.email || '',
				hiring_manager: this.getLastHiringManagersUnit({ jobPost }),
				company_name,
				years_of_experience: jobseeker?.years_of_experience,
				nationality: jobseeker?.nationality?.translations?.[this.currentLang]?.job_post,
				gender: jobseeker?.gender?.translations?.[this.currentLang]?.job_post,
				age: jobseeker?.date_of_birth ? this.agePipe.transform(jobseeker?.date_of_birth + '') : '',
				mobile_number: jobseeker?.mobile_number,
				highest_education: jobseeker?.highest_education?.translations?.[this.currentLang]?.job_post,
				creation_date: this.localizedDatePipe.transform(applicantData?.created_at, DEFAULT_DATE_FORMAT) ?? '',
				expiration_date:
					this.localizedDatePipe.transform(jobPost?.extra_details?.expiry_date, DEFAULT_DATE_FORMAT) ?? '',
				joining_date: this.getApplicantJoiningDate({ applicant: applicantData }) || '',
				...(isSuccessfulStage && {
					sign_offer_date: this.getLatestSignedOffer({ applicant: applicantData }) || '',
					interview_date: interview?.details?.time
						? this.localizedDatePipe.transform(interview?.details?.time, DEFAULT_DATE_FORMAT) ?? ''
						: '',
					job_code: jobPost.job_code || '',
				}),
				job_title: jobPost?.translations?.[this.currentLang]?.title || jobPost?.basic_details?.title,
				job_number: jobPost?.job_post_number,
				current_status: stageName,
				referred_by: applicantData?.uploaded_by?.name || '',
				referral_relationship:
					applicantData?.jobseeker?.referral_relationship?.translations?.[this.currentLang]?.job_seeker || '',
				...(isUnsuccessfulStage && {
					rejection_reason: rejectionReason,
					caused_by: causedBy,
					rejected_by: rejectedBy,
				}),
				candidate_profile: {
					isButton: true,
					icon: 'ri-eye-fill',
					clicked: () => {
						window.open(`/admin/talent-acquisition/candidate-search/profile/${jobseeker?._id}`);
					},
				},
				application_details: {
					isButton: true,
					icon: 'ri-eye-fill',
					clicked: () => {
						this.hiringManagerPermission(jobPost?._id, applicant?._id);
					},
				},
			};
		});
	}

	getLatestSignedOffer({ applicant }: { applicant: Applicant }): string | null {
		const signedOffers = applicant.job_offers?.filter(
			({ approved_by_jobseeker }) => approved_by_jobseeker.approved === SHARED_ITEM_STATUS.ACCEPTED,
		);
		const lastSignedOfferDate = signedOffers?.pop()?.approved_by_jobseeker?.action_at;

		return this.localizedDatePipe.transform(lastSignedOfferDate, DEFAULT_DATE_FORMAT);
	}

	getLastSalaryScaleUnit({ jobPost }: { jobPost: JobPostGETModel }): string {
		const lastSalaryScaleUnit = jobPost?.extra_details?.salary_scale_units?.slice(-1)?.[0];
		const { translations, name } = lastSalaryScaleUnit || {};
		return translations?.[this.currentLang]?.name || name || '';
	}

	getLastHiringManagersUnit({ jobPost }: { jobPost: JobPostGETModel }): string {
		const lastHiringManagersUnit = jobPost?.basic_details?.hiring_managers?.slice(-1)?.[0];
		const { admins } = lastHiringManagersUnit || {};
		return (
			admins?.map(({ full_name }: Admin) => full_name).join(this.translateService.instant('others.comma_v4')) ||
			''
		);
	}

	getInductionDate({ jobApplication }: { jobApplication: Applicant }): string {
		const applicationJoiningDate = jobApplication?.joining_date;
		if (applicationJoiningDate) {
			const joiningDate = new Date(applicationJoiningDate);
			const inductionDate = new Date(joiningDate.setDate(joiningDate.getDate() + 1));
			return this.localizedDatePipe.transform(inductionDate, DEFAULT_DATE_FORMAT, TIMEZONE_UTC) ?? '';
		}
		return '';
	}

	getRemainingDaysFromJoiningDate({ jobApplication }: { jobApplication: Applicant }): string {
		const joiningDateStr = jobApplication?.joining_date;
		if (!joiningDateStr) {
			return '';
		}
		const joiningDate = new Date(joiningDateStr);
		const today = new Date();
		// Reset time for accurate day difference
		joiningDate.setUTCHours(0, 0, 0, 0);
		today.setUTCHours(0, 0, 0, 0);
		const diffTime = joiningDate.getTime() - today.getTime();
		const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
		return diffDays > 0 ? diffDays + '' : '';
	}

	getApplicantJoiningDate({ applicant }: { applicant: Applicant }): string | null {
		const joiningDate = applicant?.joining_date;
		if (joiningDate) {
			return this.localizedDatePipe.transform(joiningDate, DEFAULT_DATE_TIME_FORMAT, TIMEZONE_UTC);
		}
		return '';
	}

	getUnsuccessfulStageMetadata({
		applicant,
	}: {
		applicant: Applicant;
	}): { rejectedBy: string; rejectionReason: string; causedBy: string } {
		const unsuccessfulStages = applicant?.stages?.filter(
			({ stage: stageData }) =>
				stageData?.name === 'Unsuccessful' || stageData?.translations?.EN?.name === 'Unsuccessful',
		);
		const lastUnsuccessfulStage = unsuccessfulStages?.[unsuccessfulStages.length - 1];
		const rejectionComment = lastUnsuccessfulStage?.comments?.find(
			(comment: SharedOffersModel) => comment?.rejection_reason,
		);
		const { caused_by, by, rejection_reason, reason } = rejectionComment || {};
		const translations = rejection_reason?.translations;
		const rejectionReasonName = translations?.[this.currentLang]?.name || EMPTY_DASH_LABEL;
		const rejectionReason = rejection_reason?._id === ALL_OPTIONS_ID && reason ? reason : rejectionReasonName;
		return {
			causedBy: caused_by || this.fullNamePipe.transform(by) || EMPTY_DASH_LABEL,
			rejectedBy: this.fullNamePipe.transform(by) || EMPTY_DASH_LABEL,
			rejectionReason: rejectionReason || EMPTY_DASH_LABEL,
		};
	}

	hiringManagerPermission(job_id: number = 0, applicant_id: string = '') {
		if (
			this.currentUserService.isSiteManager() &&
			!this.currentUserService.isSuperAdmin() &&
			!this.currentUserService.isSiteEmployer() &&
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
			this.currentUserService.isSiteEmployer() ||
			this.currentUserService.isRecruiter()
		) {
			window.open(`/admin/talent-acquisition/application-details/${applicant_id}`);
		} else if (this.showApplicationsByHiringManager && this.currentUserService.isHiringManager()) {
			window.open(`/admin/talent-acquisition/application/${job_id}`);
		} else {
			window.open(`/admin/man-power-plan/published-jobs`);
		}
	}
	mapJobsDetailsToDashboardColumns(
		jobsDetails: ElasticResponse,
		status?: string,
		section?: string,
	): DashboardTableRow[] {
		return jobsDetails.hits.hits.map((data: Hit) => {
			const numberOfVacancies = data._source.basic_details.number_of_vacancies;
			const orgStructure = data._source?.basic_details?.org_structure;
			return {
				job_number: data._source.job_post_number,
				job_title: data._source.translations?.[this.currentLang]?.title || data._source?.basic_details?.title,
				country: data._source.extra_details?.job_country?.translations?.[this.currentLang]?.job_post,
				city: data._source.extra_details?.job_city
					?.map((city: DropdownItem) => city.translations?.[this.currentLang]?.job_post)
					?.join(','),
				org_structure: this.getFieldTranslation.transform(orgStructure),
				number_of_vacancies: numberOfVacancies,
				...(section === DASHBOARD_JOB_SECTIONS.JOB_VACANCY_STATS &&
					(status === DASHBOARD_JOB_STATUS.PUBLISHED_ACTIVE || status === DASHBOARD_JOB_STATUS.EXPIRED) && {
						filled_Vacancies: data._source.closed_vacancies,
						unfilled_Vacancies: Math.max(0, numberOfVacancies - data._source.closed_vacancies),
					}),
				...(section !== DASHBOARD_JOB_SECTIONS.JOB_VACANCY_STATS && {
					number_of_open_vacancies: Math.max(0, numberOfVacancies - data._source.closed_vacancies),
					salary_range:
						data._source.extra_details?.expected_monthly_salary_from !== undefined
							? data._source.extra_details?.expected_monthly_salary_from +
							  ' - ' +
							  data._source.extra_details?.expected_monthly_salary_to
							: '',
				}),
				creation_date: this.localizedDatePipe.transform(data._source.created_at, DEFAULT_DATE_FORMAT) ?? '',
				expiration_date:
					this.localizedDatePipe.transform(data._source.extra_details?.expiry_date, DEFAULT_DATE_FORMAT) ??
					'',
				...(section === DASHBOARD_JOB_SECTIONS.JOB_VACANCY_STATS &&
					status === DASHBOARD_JOB_STATUS.PUBLISHED && {
						status: this.getFieldTranslation.transform(data._source.latest_status?.status),
					}),
				job_details: {
					isButton: true,
					icon: 'ri-eye-fill',
					clicked: () => {
						window.open(`/jobs/details/${data._id}`);
					},
				},
			};
		});
	}

	openJobDetailsModal({ title, section, status }: { title: string; section?: string; status: string }): NgbModalRef {
		const modal = this.modalReference.open(DashboardModalComponent, {
			modalDialogClass: 'modal-w-full',
			centered: true,
		});
		modal.componentInstance.title = title;
		modal.componentInstance.searchPlaceholder = 'dashboard.search_by_job_title_v2';
		modal.componentInstance.columns = [
			{
				header: 'dashboard.job_id',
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
			...(section === DASHBOARD_JOB_SECTIONS.JOB_VACANCY_STATS &&
			(status === DASHBOARD_JOB_STATUS.PUBLISHED_ACTIVE || status === DASHBOARD_JOB_STATUS.EXPIRED)
				? [
						{
							header: 'dashboard.filled_vacancies_v1',
							key: 'filled_Vacancies',
						},
						{
							header: 'dashboard.unfilled_vacancies',
							key: 'unfilled_Vacancies',
						},
				  ]
				: []),

			...(section !== DASHBOARD_JOB_SECTIONS.JOB_VACANCY_STATS
				? [
						...(DASHBOARD_JOB_STATUS.PUBLISHED_ACTIVE === status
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
				  ]
				: []),

			{
				header: 'dashboard.job_creation_date',
				key: 'creation_date',
			},
			{
				header: 'dashboard.job_expiration_date',
				key: 'expiration_date',
			},
			...(section === DASHBOARD_JOB_SECTIONS.JOB_VACANCY_STATS && status === DASHBOARD_JOB_STATUS.PUBLISHED
				? [
						{
							header: 'dashboard.status',
							key: 'status',
						},
				  ]
				: []),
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

	exportToExcelBlob({
		path,
		params,
	}: {
		path: string;
		params: { [key: string]: string | number | boolean | string[] };
	}): Observable<Blob> {
		return this.http.get(`${path}`, { params, responseType: 'blob' });
	}

	fetchMultiEmployerCompany({ filterParams, wantedKey }: { filterParams: any; wantedKey: string }) {
		this.templateApi(apiPaths.multiEmployer.company.getAll, filterParams, wantedKey);
	}
	prepareApi = {
		call: ({
			filterParams,
			sectionsParams,
			userPermissions = {},
		}: {
			filterParams: any;
			sectionsParams: any;
			userPermissions: { [key: string]: boolean };
		}) => {
			const canShowJobPostData =
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_PUBLISHED_JOBS_BREAKDOWN_AND_ACTIVE_JOBS_AGEING] ||
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_ACTIVE_VACANCIES_BREAKDOWN_AND_VACANCY_ANALYSIS] ||
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_EXPIRED_JOBS_STATUS_AND_CANDIDATE_SEARCHES] ||
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_JOBS_BY_COUNTRIES_AND_CITIES] ||
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_JOBS_DETAILS] ||
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_AVERAGE_TIME_TO_APPROVE_REQUISITION] ||
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_JOB_REQUISITION_BREAKDOWN];

			const canShowJobApplicationData =
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_APPLICANTS_ANALYSIS] ||
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_JOBS_DETAILS] ||
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_OFFERS_DETALIS];

			const canShowJobPostSearch =
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_EXPIRED_JOBS] ||
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_SOON_TO_EXPIRE_JOBS] ||
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_RECENTLY_ADDED_JOBS];

			const canShowTemplatesList =
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_CURRENT_HIRING_STATUS] ||
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_RECRUITMENT_METRICS] ||
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_RECRUITMENT_FUNNEL] ||
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_LENGTH_OF_RECRUITMENT_PROCESS] ||
				userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_LAST_STAGE_STATUS];

			const isSiteMangerSystem = this.currentUserService.isSiteMangerSystem();
			if (canShowJobPostData) {
				this.templateApi(apiPaths.dashboard.getJobPostData, {
					...filterParams,
					...sectionsParams.vacancyAnalysisParams,
					...sectionsParams.jobsByCountriesAndCities,
				});
			}

			if (canShowJobApplicationData) {
				this.templateApi(apiPaths.dashboard.getJobApplicationData, filterParams);
			}

			if (userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_APPLICATION_STATS]) {
				this.templateApi(
					apiPaths.dashboard.jobVsApplications,
					{ ...filterParams, ...sectionsParams.jobsVsApplicationsParams },
					'jobs_vs_applications',
					'years_dropdown',
				);
			}

			if (userPermissions.viewjobVacancyStats) {
				this.templateApi(apiPaths.dashboard.TotalKeywordSearch, filterParams);
			}

			if (userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_CURRENT_HIRING_STATUS]) {
				this.templateApi(
					apiPaths.dashboard.currentHiringStatus,
					{ ...filterParams, ...sectionsParams.currentHiringStatusParams },
					'current_hiring_status',
				);
				if (isSiteMangerSystem) {
					this.fetchMultiEmployerCompany({ filterParams, wantedKey: 'hiring_status_employer' });
				}
			}

			if (userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_RECRUITMENT_FUNNEL]) {
				this.templateApi(
					apiPaths.dashboard.funnelAnalytics,
					{ ...filterParams, ...sectionsParams.funnelAnalytics },
					'funnel_analytics',
				);
			}

			if (userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_LENGTH_OF_RECRUITMENT_PROCESS]) {
				this.templateApi(apiPaths.dashboard.recruitmentPath, filterParams, 'recruitment_process');
			}

			if (canShowJobPostSearch) {
				this.templateApi(apiPaths.dashboard.jobPostSearch, filterParams, 'job_post_search');
			}

			if (userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_RECRUITMENT_CONVERSIONS]) {
				this.templateApi(
					apiPaths.dashboard.recruitmentConversions,
					{ ...filterParams, ...sectionsParams.recruitmentConversions, limit: '3' },
					'recruitment_conversions',
				);
			}

			if (userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_LAST_STAGE_STATUS]) {
				this.templateApi(
					apiPaths.dashboard.getLastStageStatus,
					{ ...filterParams, ...sectionsParams.lastStageStatusParams },
					'last_stage_status',
				);
				if (isSiteMangerSystem) {
					this.fetchMultiEmployerCompany({ filterParams, wantedKey: 'last_stage_status_employer' });
				}
			}

			this.templateApi(apiPaths.admin.jobPosting.getStatuses, undefined, 'job_status');

			if (canShowTemplatesList) {
				this.templateApi(apiPaths.admin.stagesBuilder.templates.list, { limit: '1000' }, 'template_list');
			}

			if (userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_JOB_SOURCING_CHANNELS]) {
				this.templateApi(apiPaths.dashboard.getJobsSources, filterParams, 'job_sourcing_channels');
			}
		},
		callJobRequisitionsApis: () => {
			this.templateApi(apiPaths.dashboard.getJobPostData);
			this.templateApi(apiPaths.dashboard.jobRequisitions.budgetedVacancies);
			this.templateApi(apiPaths.dashboard.jobRequisitions.vacancieStats);
			this.templateApi(apiPaths.dashboard.jobRequisitions.requisitionCalculation, {}, 'requisitionCalculation');
		},
	};

	templateApi(url: string, params?: { [key: string]: string | string[] }, wantedKey?: string, subKey?: string): void {
		this.http
			.get(url, { params })
			.pipe(takeUntil(this.isDestroyed))
			.subscribe(data => {
				if (wantedKey) {
					this.allData = { ...this.allData, [wantedKey]: data };
				} else {
					this.allData = { ...this.allData, ...data };
				}

				// Sub key is in case we need to load data from a [wantedKey] but we need it to be in object root
				// for example we have `years_dropdown`(subKey) inside `jobs_vs_applications`(wantedKey) that we need to load to all data
				if (subKey) {
					this.allData = { ...this.allData, [subKey]: data[subKey] };
				}

				this.allDataObservable$.next(this.allData);
			});
	}
	openOffersModal({ isRejectedOfferType = true }: { isRejectedOfferType?: boolean }): NgbModalRef {
		const modal = this.modalReference.open(DashboardModalComponent, {
			modalDialogClass: 'modal-w-full',
			centered: true,
		});
		modal.componentInstance.title = isRejectedOfferType ? 'dashboard.rejected_offers' : 'dashboard.accepted_offers';
		modal.componentInstance.searchLabel = 'dashboard.search_by_job_title_v2';
		modal.componentInstance.searchKey = 'job_title';
		modal.componentInstance.isShowJobTitleInput = true;
		modal.componentInstance.isShowSearchInput = false;
		modal.componentInstance.isRejectedOfferType = isRejectedOfferType;
		modal.componentInstance.defaultParams = {
			offer_status: isRejectedOfferType ? STATUS.REJECTED : STATUS.ACCEPTED,
		};

		modal.componentInstance.inputsFilterSchema = [
			{
				config: { hideTopLabel: true },
				key: isRejectedOfferType ? 'rejection_date_from' : 'acceptance_date_from',
				label: isRejectedOfferType ? 'fields_list.rejection_date_from' : 'fields_list.acceptance_date_from',
				placeholder: isRejectedOfferType
					? 'fields_list.rejection_date_from'
					: 'fields_list.acceptance_date_from',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: isRejectedOfferType ? 'rejection_date_to' : 'acceptance_date_to',
				placeholder: isRejectedOfferType ? 'fields_list.rejection_date_to' : 'fields_list.acceptance_date_to',
				label: isRejectedOfferType ? 'fields_list.rejection_date_to' : 'fields_list.acceptance_date_to',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
			{
				key: 'user_type',
				label: '',
				placeholder: 'dashboard.user_type',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				options: [
					{
						option: 'dashboard.admin',
						_id: USER_TYPES.ADMIN,
					},
					{
						option: 'dashboard.candidate',
						_id: USER_TYPES.JOB_SEEKER,
					},
				],
				config: {
					hideTopLabel: true,
				},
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
				header: 'dashboard.job_id',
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
				header: 'dashboard.candidate_nationality',
				key: 'candidate_nationality',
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
			...(isRejectedOfferType
				? [
						{
							header: 'dashboard.rejected_by_v2',
							key: 'rejected_by',
							fitContent: true,
						},
						{
							header: 'dashboard.user_type',
							key: 'user_type',
						},
						{
							header: 'dashboard.rejection_date',
							key: 'rejection_date',
						},
						{
							header: 'dashboard.rejection_reason',
							key: 'rejection_reason',
						},
				  ]
				: [
						{
							header: 'dashboard.accepted_by',
							key: 'accepted_by',
							fitContent: true,
						},
						{
							header: 'dashboard.user_type',
							key: 'user_type',
						},
						{
							header: 'dashboard.acceptance_date',
							key: 'acceptance_date',
						},
						{
							header: 'dashboard.acceptance_reason',
							key: 'acceptance_reason',
						},
						{
							header: 'dashboard.total_salary',
							key: 'total_salary',
						},
						{
							header: 'dashboard.joining_date',
							key: 'joining_date',
						},
						{
							header: 'dashboard.job_post_units',
							key: 'job_post_units',
						},
				  ]),
		];
		return modal;
	}

	getOffersData(
		{ params }: { params: { [key: string]: string | number } },
		isRejectedOfferType: boolean,
	): Observable<DashboardOffersList> {
		return this.http
			.get<DashboardOffersList>(apiPaths.dashboard.getOffers, {
				params: { ...params, offer_status: isRejectedOfferType ? STATUS.REJECTED : STATUS.ACCEPTED },
			})
			.pipe(
				map(data => {
					return data;
				}),
			);
	}

	mapOffersDetailsToDashboardColumns(
		rejectedOffersData: DashboardOffersList,
		isRejectedOfferType: boolean,
	): DashboardTableRow[] {
		const candidateTypeTranslation = this.translateService.instant('dashboard.candidate');
		const adminTypeTranslation = this.translateService.instant('dashboard.admin');
		const comma = this.translateService.instant('others.comma_v4');
		return rejectedOffersData.docs.map(
			({
				approved_by_approvers,
				joining_date,
				job_number,
				translations,
				country,
				city,
				job_title,
				org_structure,
				reference_number,
				candidate_name,
				candidate_nationality,
				candidate_email,
				approvers,
				approved_by_jobseeker,
				offer_file,
				approvers_first,
				salary_to_be_offered,
				job_units,
			}) => {
				const isRejectedByApprovers = !approved_by_approvers;
				const rejectionOrAcceptanceDate = isRejectedOfferType
					? isRejectedByApprovers
						? approvers?.action_at
						: approved_by_jobseeker.action_at
					: approvers_first
					? approved_by_jobseeker.action_at
					: approvers?.action_at;
				const approverReason = approvers?.reason;
				const jobseekerReason = approved_by_jobseeker?.reason;
				const approverFullName = this.usersService.getUserFullNameWithDelegate({
					user: approvers.action_by,
					delegatee: approvers?.delegatee,
				});
				const joiningDate = joining_date || approved_by_jobseeker?.joining_date;

				return {
					job_number,
					job_title: translations?.[this.currentLang]?.title || job_title,
					country: country?.translations?.[this.currentLang]?.job_post,
					city: city
						?.map((cityItem: DropdownItem) => cityItem.translations?.[this.currentLang]?.job_post)
						?.join(comma),
					org_structure: this.getFieldTranslation.transform(org_structure),
					ref_number: reference_number,
					candidate_name,
					candidate_nationality: candidate_nationality?.job_post,
					user_type: isRejectedOfferType
						? isRejectedByApprovers
							? adminTypeTranslation
							: candidateTypeTranslation
						: approvers_first
						? candidateTypeTranslation
						: adminTypeTranslation,
					candidate_email,
					[isRejectedOfferType ? 'rejected_by' : 'accepted_by']: isRejectedOfferType
						? isRejectedByApprovers
							? approverFullName
							: candidate_name
						: approvers_first
						? candidate_name
						: approverFullName,
					[isRejectedOfferType ? 'rejection_date' : 'acceptance_date']: rejectionOrAcceptanceDate
						? this.localizedDatePipe.transform(rejectionOrAcceptanceDate, DEFAULT_DATE_FORMAT)
						: '',
					[isRejectedOfferType ? 'rejection_reason' : 'acceptance_reason']: isRejectedOfferType
						? isRejectedByApprovers
							? approverReason
							: jobseekerReason
						: approvers_first
						? jobseekerReason
						: approverReason,
					shared_offer: {
						isButton: true,
						icon: 'ri-download-fill',
						clicked: () => {
							this.filesService.openFile({
								fileKey: encodeURIComponent(offer_file),
							});
						},
					},
					total_salary:
						formatNumberForCurrentLanguage({
							value: salary_to_be_offered,
							numberOfDecimalDigits: this.numberOfDecimalDigits,
							targetLanguage: LANGUAGE.EN,
						}) || EMPTY_DASH_LABEL,
					job_post_units: job_units,
					joining_date: this.localizedDatePipe.transform(joiningDate, DEFAULT_DATE_FORMAT),
				};
			},
		);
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

	getLastStageJobs(params: { [key: string]: string }): Observable<LastStageJobsResponse> {
		return this.http.get<LastStageJobsResponse>(`${apiPaths.dashboard.getLastStageJobs}`, { params });
	}

	openLastStageStatusModal(title: string): NgbModalRef {
		const modal = this.modalReference.open(DashboardModalComponent, {
			modalDialogClass: 'modal-w-full',
		});
		modal.componentInstance.title = title;
		modal.componentInstance.searchPlaceholder = 'dashboard.search';
		modal.componentInstance.columns = this.lastStageStatusSchema;
		modal.componentInstance.loading = false;
		return modal;
	}

	mapLastStageDetailsToDashboardColumns(lastStagesData: LastStageJobsResponse): DashboardTableRow[] {
		return lastStagesData?.docs.map(({ job_post_number, translations, jobseeker_count, basic_details, _id }) => {
			return {
				job_number: job_post_number,
				job_title: translations?.[this.currentLang]?.title || basic_details?.title,
				job_total_candidates: jobseeker_count,
				application_details: {
					isButton: true,
					icon: 'ri-eye-fill',
					clicked: () => {
						window.open(`/admin/talent-acquisition/application/${_id}`);
					},
				},
			};
		});
	}

	generateJobSourcingItemsToShow(jobSourcingData: JobSourcingItem[], socialMediaSettings: SocialMediaSettings) {
		const results: JobSourcingItem[] = [];
		this.checkCanShowJobSourcingSection(jobSourcingData, socialMediaSettings, results);
		return results.sort((a: { count: number }, b: { count: number }) => b.count - a.count);
	}

	checkCanShowJobSourcingSection(
		jobSourcingData: JobSourcingItem[],
		socialMediaSettings: SocialMediaSettings,
		results: JobSourcingItem[],
	) {
		const enabledSources = this.getEnabledSocialMediaSources(socialMediaSettings);
		const hasJobSourcingData = jobSourcingData && jobSourcingData.length > 0;
		const jobSourcingItemsToShow = hasJobSourcingData
			? jobSourcingData
			: enabledSources.map(source => ({ source, count: 0 }));

		jobSourcingItemsToShow.forEach(item => {
			const sourceKey = item.source.toUpperCase() as keyof typeof JOB_SOURCING_DATA;
			if (sourceKey in JOB_SOURCING_DATA && (item.count > 0 || enabledSources.includes(sourceKey))) {
				results.push({
					count: item.count,
					source: sourceKey.toLowerCase(),
					...JOB_SOURCING_DATA[sourceKey],
				});
			}
		});
	}

	getEnabledSocialMediaSources(socialMediaSettings: SocialMediaSettings): (keyof typeof JOB_SOURCING_DATA)[] {
		return Object.keys(socialMediaSettings)
			.filter(key => socialMediaSettings[key as keyof SocialMediaSettings])
			.map(setting => setting.replace(/show_|_icon/g, '').toUpperCase()) as (keyof typeof JOB_SOURCING_DATA)[];
	}

	destroyApiCall(): void {
		this.isDestroyed.next(true);
	}

	openReferredCandidatesModal(): NgbModalRef {
		const modal = this.modalReference.open(DashboardModalComponent, {
			modalDialogClass: 'modal-w-full',
			centered: true,
		});
		modal.componentInstance.title = 'dashboard.referred_candidates';
		modal.componentInstance.searchPlaceholder = 'dashboard.search_by_candidate_name';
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
				header: 'dashboard.referred_by',
				key: 'referred_by',
			},
			{
				header: 'dashboard.referral_relationship',
				key: 'referral_relationship',
			},
			{
				header: 'dashboard.applied_date',
				key: 'creation_date',
			},
			{
				header: 'dashboard.job_title',
				key: 'job_title',
			},
			{
				header: 'dashboard.current_status',
				key: 'current_status',
			},
			{
				header: 'dashboard.candidate_profile',
				key: 'candidate_profile',
			},
		];
		modal.componentInstance.loading = false;
		return modal;
	}

	getReferredCandidates({ params }: { params: { [key: string]: string | number } }): Observable<ElasticResponse> {
		return this.http.get<ElasticResponse>(`${apiPaths.dashboard.getReferredCandidates}`, {
			params,
		});
	}
}
