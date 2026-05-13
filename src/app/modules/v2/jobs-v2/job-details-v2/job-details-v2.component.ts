import { Component, Input, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { JOB_DETAILS_FIELDS, JOB_STATUS } from '@shared/constants/jobs';
import { USER_TYPES } from '@shared/constants/users';
import { LANGUAGE, META_TAGS_NAMES } from '@shared/constants/website-settings';
import { JobCity } from '@shared/models/agency-shared-jobs.model';
import { Benefit } from '@shared/models/benefits.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { InternalHiringType, JobPostGETModel, OrgStructureUnit } from '@shared/models/job-post.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { MetaService } from '@shared/services/meta.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { JobQuestionnaireModalComponent } from '../../../job-seeker/jobs/job-questionnaire-modal/job-questionnaire-modal.component';
import { JobSeekerJobsService } from '../../../job-seeker/jobs/job-seeker-jobs.service';
import { viewFile } from '@shared/utilities/download-file';
import { scrollToInvalidInput } from '@shared/utilities/scroll-to';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { EMPLOYER_JOBS_ACTIONS } from '@shared/constants/employer';
import { MultiEmployerService } from '@v2/multi-Employer/service/multi-employer.service';
import { SocialButtonsComponent } from '@shared/components/social-buttons/social-buttons.component';
import { MoyasarPaymentModalComponent } from '@shared/components/moyasar-payment-modal/moyasar-payment-modal.component';
import { ExtraField } from '@shared/models/extra-field.model';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { JobsV2Service } from '../jobs-v2.service';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { DynamicPageService } from '@modules/v2/static-pages/services/dynamic-page.service';
import { INTERNAL_HIRING_REFERENCES } from '@shared/constants/general';
import { ProfileService } from '@modules/v2/profile-v2/services/profile.service';
import { decodeHtmlEntities } from '@shared/utilities/string';

@Component({
	selector: 'hyr-job-details-v2',
	templateUrl: './job-details-v2.component.html',
	styleUrls: ['./job-details-v2.component.scss'],
})
export class JobDetailsV2Component implements OnInit {
	constructor(
		private jobSeekerJobsService: JobSeekerJobsService,
		public router: Router,
		private modalService: NgbModal,
		public currentUserService: CurrentUserService,
		private metaService: MetaService,
		private titleService: Title,
		public translateService: TranslateService,
		public websiteSettingsService: WebsiteSettingsService,
		public orgStructureService: OrgStructureService,
		public route: ActivatedRoute,
		private multiEmployerService: MultiEmployerService,
		private jobPostListService: JobPostListService,
		private authService: AuthService,
		private fullNamePipe: FullNamePipe,
		private jobsV2Service: JobsV2Service,
		private fieldTranslationPipe: getFieldTranslationPipe,
		private dynamicPageService: DynamicPageService,
		private profileService: ProfileService,
	) {}

	@Input() isJobDetailsProvided = false;
	@Input() title? = 'man_power_plan.vacancy_details';
	@Input() isMultiEmployer = false;
	mainInfoList: any[] = [];
	jobId: string | null = '';
	jobDetails!: JobPostGETModel;
	isLoading = false;
	isEasyApproval = false;
	apiPaths = apiPaths;
	type = '';
	inputBuilderModalReference: NgbModalRef | null = null;
	inputBuilderTypes = INPUT_BUILDER_TYPES;
	extraFields: ExtraField[] | undefined = [];
	USER_TYPES = USER_TYPES;
	websiteSettingsData!: WebsiteSettings;
	canApply = false;
	canShare = false;
	isAllShareOptionsOff = false;
	recruiters: string[] = [];
	hiringManagers: string[] = [];
	activeStatus: any = {};
	canShowDetails = false;
	encodeURIComponent = encodeURIComponent;
	currentUserLanguage = '';
	isNewWindowTab = false;
	isCurrentUserLoggedIn = false;
	isJobSeeker = false;
	canShowJobStatus = false;
	statusBackground = '';
	isLoadingData = true;
	JOB_STATUS = JOB_STATUS;
	daysToClose = -1;
	agencies = '';
	isRecruiter = false;
	canSeeApplications = false;
	closedByFullName = '';
	canUpdateJob = false;
	isDatePublishedVisible = true;
	isOrgStructureUnitsVisible = false;
	orgStructureUnitsName = '';
	jobSector?: string;
	generalProvisionContent = '';
	jobDescription = '';
	jobRequirements = '';
	isHiringManager = false;
	isJobPublished = false;

	get showPaymentBox(): boolean {
		return (
			(this.isJobSeeker || !this.isCurrentUserLoggedIn) &&
			!!this.websiteSettingsData?.enable_paid_job_applications &&
			!!this.jobDetails?.paid_apply?.enabled
		);
	}

	get isAwaitingPaidApply(): boolean {
		return !!this.jobDetails?.pending_paid_apply?.awaiting_payment;
	}

	init(): void {
		this.setFormattedJobDetails();
		this.websiteSettingsData = this.websiteSettingsService.getWebsiteSettings();
		const {
			show_org_structure_unit,
			job_seeker_can_see_current_process_stage,
			show_applications_by_hiring_manager,
		} = this.websiteSettingsData || {};

		this.isRecruiter = this.currentUserService.isRecruiter();
		this.isHiringManager = this.currentUserService.isHiringManager() && !this.currentUserService.isSuperAdmin();
		this.canShowDetails =
			this.isHiringManager ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isSiteManager() ||
			this.currentUserService.isSiteEmployer() ||
			this.isRecruiter;

		this.isJobSeeker = this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER;
		this.isAllShareOptionsOff = this.websiteSettingsService.isAllSharingOptionsOff();
		this.isOrgStructureUnitsVisible = show_org_structure_unit;
		this.canShowJobStatus =
			this.canShowDetails ||
			(this.isJobSeeker && job_seeker_can_see_current_process_stage && !!this.jobDetails?.applied);
		this.isCurrentUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
		this.canSeeApplications = this.jobPostListService.canSeeApplications({
			showApplicationsByHiringManager: show_applications_by_hiring_manager,
		});
		this.formatExtraFields();
		// translate main sections
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			Object.values(JOB_DETAILS_FIELDS).map((value: string) => {
				if (value === JOB_DETAILS_FIELDS.LANGUAGES) {
					this.jobDetails.preferable.languages.forEach(({ language }) => {
						translateDropDownField(language);
					});
				} else if (value === JOB_DETAILS_FIELDS.JOB_CITY) {
					this.jobDetails.extra_details.job_city.forEach((jobCity: JobCity) => {
						translateDropDownField(jobCity);
					});
				} else if (this.jobDetails.extra_details[value]) {
					translateDropDownField(this.jobDetails.extra_details[value]);
				}
			});

			// translate benefits
			this.jobDetails?.extra_details?.benefits.forEach((benefit: Benefit) => {
				translateDropDownField(benefit);
			});
			// translate skills
			this.jobDetails?.preferable?.skills.forEach(skill => {
				translateDropDownField(skill);
			});
		}
		this.jobDetails?.basic_details?.org_structure_units?.forEach((orgStructureUnit: OrgStructureUnit) => {
			orgStructureUnit.name =
				orgStructureUnit?.translations?.[this.currentUserLanguage]?.name || orgStructureUnit?.name;
		});

		this.jobSeekerJobsService.resetMainInfoArray();

		if (this.jobDetails?.extra_details) {
			// generate main job info details
			[
				...(this.canShowDetails ? ['sector'] : []),
				'functional_area',
				'experience_level',
				'years_of_experience',
				'monthly_salary_range',
				'minimum_education',
				'languages',
				'gender',
				'job_type',
				'joining_date',
				'driving_license',
				'marital_status',
			].forEach(value => {
				this.jobSeekerJobsService.generateMainInfoData(
					value,
					this.jobDetails.extra_details,
					this.jobDetails.preferable || {},
				);
			});
			this.getMainInfoList();
			this.setJobSector();
		}
		this.updateMeta(this.jobDetails);
		this.initRoles();
		this.findActiveStatus(this.jobDetails);
		if (this.canShowDetails) {
			this.recruiters = this.orgStructureService.fillRecruiters(this.jobDetails);
			this.hiringManagers = this.orgStructureService.fillHiringMangers(this.jobDetails);
		}
		this.daysToClose = this.multiEmployerService.clacDaysToClose({
			expiryDate: this.jobDetails?.extra_details?.expiry_date,
		});
		this.agencies = this.getAgenciesString();
		this.closedByFullName = this.fullNamePipe.transform(this.jobDetails?.closed_by);
		this.canUpdateJob = this.jobsV2Service.canUpdateJobFromJobDetails({ canShowDetails: this.canShowDetails });
		this.isDatePublishedVisible = !!this.jobDetails?.hidden_fields?.date_published;

		if (this.isOrgStructureUnitsVisible) {
			this.orgStructureUnitsName = this.jobSeekerJobsService.getOrgStructureUnitsName({
				jobPost: this.jobDetails,
			});
		}
	}

	getGeneralProvisionContent({ internalHiringType }: { internalHiringType: InternalHiringType }): void {
		this.dynamicPageService
			.getDynamicPage({ name: INTERNAL_HIRING_REFERENCES[internalHiringType] })
			.subscribe(data => {
				this.generalProvisionContent = data.content;
			});
	}

	setJobSector() {
		const sector = this.jobDetails?.extra_details?.sector;
		this.jobSector = this.fieldTranslationPipe.transform(sector, 'job_post');
	}

	ngOnInit(): void {
		//TODO:: Remove setTimeout
		setTimeout(() => {
			const scrollTo = this.route.snapshot.paramMap.get('scrollTo');
			if (scrollTo) {
				scrollToInvalidInput(document?.getElementById(scrollTo) as Element);
			}
		}, 1000);
		this.isEasyApproval = !!this.route.snapshot.paramMap.get('approval');
		const paramKey = this.isJobDetailsProvided ? 'id' : 'jobPostId';
		this.jobId = this.route.snapshot.paramMap.get(paramKey);

		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.getJobDetails(this.jobId);
		this.isNewWindowTab = window.history.length === 1;
	}

	getAgenciesString(): string {
		const agencies: string[] = [];
		this.jobDetails.shared_with?.forEach(agency => {
			agencies.push(agency.agency?.name || '');
		});
		return agencies.join(this.translateService.instant('others.comma_v4'));
	}

	formatExtraFields(): void {
		this.extraFields = this.jobDetails?.job_extra_fields?.map(field => {
			field.values = field?.values?.map((value: any) => {
				const currentValue = { value: '', comment: '' };
				if (value?.option) {
					currentValue.value = value.option;
				} else if (value?.translations) {
					value = value.translations?.[this.currentUserLanguage];
					currentValue.value = value?.job_seeker || value?.job_post;
				}
				if (value.with_comment) {
					currentValue.comment = field?.comment || '';
				}
				return currentValue;
			});
			if (field.type === this.inputBuilderTypes.UPLOAD) {
				field.config = { ...field.config, hideTopLabel: true };
			}
			return field;
		});
		this.extraFields = this.extraFields?.filter(
			field =>
				this.checkExtraFieldIfExists(field) &&
				!this.websiteSettingsService.isHiddenField(field.label) &&
				(this.canShowDetails || field.visible_to_jobseeker),
		);
	}

	findActiveStatus(data: JobPostGETModel): void {
		this.activeStatus = data?.status_history?.find(
			({ status }) => status?.name ?? '' === JOB_STATUS.PUBLISHED_ACTIVE,
		);
	}

	initRoles(): void {
		// This code is to handle edge cases in case the cron job didn't run yet
		const expiryDate = new Date(this.jobDetails?.extra_details?.expiry_date);
		const startDate = new Date(this.jobDetails?.extra_details?.start_date);
		const currentDate = new Date();
		expiryDate.setDate(expiryDate.getDate() + 1);
		if (
			expiryDate >= currentDate &&
			startDate <= currentDate &&
			this.jobDetails?.latest_status?.status?.name === JOB_STATUS.PUBLISHED_ACTIVE
		) {
			this.canApply = true;
		}
		this.canShare =
			this.jobDetails?.latest_status?.status?.name === JOB_STATUS.PUBLISHED_ACTIVE && !this.isAllShareOptionsOff;
	}

	updateMeta(data: JobPostGETModel): void {
		this.metaService.updateMeta([
			{
				name: META_TAGS_NAMES.DESCRIPTION,
				content: data?.extra_details?.job_description?.replace(/<\/?[^>]+(>|$)/g, ''),
			},
			{ property: 'og:' + META_TAGS_NAMES.TITLE, content: data?.basic_details?.title },
			{
				property: 'og:' + META_TAGS_NAMES.DESCRIPTION,
				content: data?.extra_details?.job_description?.replace(/<\/?[^>]+(>|$)/g, ''),
			},
			{ property: 'og:' + META_TAGS_NAMES.TYPE, content: 'article' },
			{
				property: 'og:' + META_TAGS_NAMES.URL,
				content: `${window.location.origin}/jobs/details/${data?._id}`,
			},
			{
				property: 'og:' + META_TAGS_NAMES.KEYWORDS,
				content: this.websiteSettingsData?.site_keywords?.toString(),
			},
			{
				property: 'og:' + META_TAGS_NAMES.IMAGE,
				content: this.websiteSettingsData?.default_social_sharing_image
					? apiPaths.files.getFile.replace(
							'{file_key}',
							this.websiteSettingsData?.default_social_sharing_image,
					  )
					: '',
			},
		]);
		this.titleService.setTitle(data?.basic_details?.title);
	}

	getMainInfoList(): void {
		this.mainInfoList = [];
		this.jobSeekerJobsService.getMainInfoList().then((data: any) => {
			this.mainInfoList = data;
		});
	}

	applyJob(): void {
		// if it contains job-seeker, then we are authenticated and we are on job seeker account
		if (this.router.url.includes('job-seeker') || this.currentUserService.isCurrentUserLoggedIn()) {
			if (!this.currentUserService.isProfileCompleted()) {
				this.setRedirectUrlAfterRegistration();
				this.currentUserService.redirectToDefaultPage();
				return;
			}
			if (this.isAwaitingPaidApply) {
				this.openPaymentModal({ payload: { job_post: this.jobId } });
				return;
			}
			this.openApplyingJobsProcessModal();
		} else {
			let params = this.getSearchParams({});
			// auto apply if payment box is shown
			if (this.showPaymentBox) {
				params = this.getSearchParams({ withAutoApply: true });
			}
			const urlTree = this.router.createUrlTree(['/auth'], {
				queryParams: {
					returnUrl: `/jobs/details/${this.jobId}${params}`,
				},
			});
			this.setRedirectUrlAfterRegistration({ params });
			this.router.navigateByUrl(urlTree.toString());
		}
	}

	openApplyingJobsProcessModal(): void {
		if (!this.generalProvisionContent) {
			this.openCvUpdateModal();
			return;
		}
		this.dynamicPageService.openGeneralProvisionModal({
			Html: this.generalProvisionContent,
			submit: () => this.openCvUpdateModal(),
		});
	}

	openCvUpdateModal(): void {
		if (!this.websiteSettingsData.enable_cv_confirmation_on_apply) {
			this.openApplyJobModal();
			return;
		}
		this.profileService.openCvConfirmationModal({
			onSubmit: () => {
				this.openApplyJobModal();
			},
		});
	}

	openApplyJobModal(): void {
		// if questionnaire answer required
		if (this.jobDetails?.questionnaires?.length) {
			this.openQuestionModal();
		} else {
			this.openConfirmationModal();
		}
	}

	setRedirectUrlAfterRegistration({ params }: { params?: string } = { params: window.location.search }): void {
		this.authService.setRedirectUrlAfterRegistration(`${window.location.pathname}${params}`);
	}

	openConfirmationModal(): void {
		const modalReference = this.modalService.open(ModalComponent, { centered: true });
		modalReference.componentInstance.header = this.translateService.instant('job_seeker.apply_to_job_header', {
			name: this.jobDetails?.translations?.title || this.jobDetails?.basic_details?.title,
		});
		modalReference.componentInstance.body = this.translateService.instant('job_seeker.apply_to_job_body', {
			name: this.jobDetails?.translations?.title || this.jobDetails?.basic_details?.title,
		});
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.result.then(() => {
			if (this.showPaymentBox) {
				const source = this.getJobSource();
				this.openPaymentModal({
					payload: {
						job_post: this.jobId,
						...(source && { source }),
					},
				});
				return;
			}
			this.isLoading = true;
			this.sendApplyRequest();
		});
	}

	openQuestionModal(): void {
		this.inputBuilderModalReference = this.modalService.open(JobQuestionnaireModalComponent, {
			size: 'lg',
			centered: true,
			backdrop: 'static',
		});

		this.inputBuilderModalReference.componentInstance.questionnaires = this.jobDetails.questionnaires;
		this.inputBuilderModalReference.result.then(
			questionnairesAnswers => {
				if (this.showPaymentBox) {
					const source = this.getJobSource();
					this.openPaymentModal({
						payload: {
							job_post: this.jobId,
							questionnaires: questionnairesAnswers,
							...(source && { source }),
						},
					});
					return;
				}
				this.sendApplyRequest(questionnairesAnswers);
			},
			() => {},
		);
	}

	getJobSource(): string | null {
		return this.route.snapshot.queryParamMap.get('source');
	}

	sendApplyRequest(
		questionnairesAnswers: { _id: string; name: string; questions: DynamicInput[] }[] | null = null,
	): void {
		this.isLoading = true;
		const source = this.getJobSource();
		this.jobSeekerJobsService
			.applyForJob({
				job_post: this.jobId,
				...(questionnairesAnswers && { questionnaires: questionnairesAnswers }),
				...(source && { source }),
			})
			.subscribe(
				() => {
					this.jobDetails.applied = true;
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	openPaymentModal({
		payload,
	}: {
		payload: {
			job_post: string | null;
			questionnaires?: { _id: string; name: string; questions: DynamicInput[] }[];
			source?: string;
		};
	}): void {
		const userData = this.currentUserService.getUserData()?.user;
		const jobTitle =
			this.jobDetails?.translations?.[this.currentUserLanguage]?.title || this.jobDetails?.basic_details?.title;
		const modalReference = this.modalService.open(MoyasarPaymentModalComponent, {
			size: 'lg',
		});
		modalReference.componentInstance.applyPayload = payload;
		modalReference.componentInstance.jobTitle = jobTitle;
		modalReference.componentInstance.applicantName =
			userData?.full_name || `${userData?.first_name || ''} ${userData?.last_name || ''}`.trim();
		modalReference.componentInstance.email = userData?.email || '';
		modalReference.componentInstance.amount = this.jobDetails?.paid_apply?.amount;
		modalReference.componentInstance.currency = decodeHtmlEntities({
			str: this.jobDetails?.paid_apply?.currency?.abbreviation || '',
		});
	}

	openSocialSharePopup(): void {
		const modal = this.modalService.open(SocialButtonsComponent, { size: 'lg' });
		modal.componentInstance.jobPostId = this.jobDetails._id;
		modal.componentInstance.url = window.location.origin + '/jobs/details/' + this.jobDetails._id;
		modal.result.then(() => {}).catch(() => {});
	}

	checkExtraFieldIfExists(item: DynamicInput): boolean {
		// check extra field answers
		if (item.hasOwnProperty('with_comment') && !item?.answer && !item?.answer?.length) {
			return false;
		}
		// check for hidden field
		return !(this.jobDetails?.hidden_fields && this.jobDetails.hidden_fields[item.label]);
	}

	checkFieldIfExists(item: any): boolean {
		// check for null, empty and undefined
		if (typeof item.value === 'undefined' || item.value === null || item.value === '') {
			return false;
		}

		// check for hidden field
		return (
			this.canShowDetails ||
			!(this.jobDetails?.hidden_fields && this.jobDetails.hidden_fields[item.label] === false)
		);
	}

	// formatDropDownList(): void {
	// 	this.jobDetails.job_extra_fields?.map(field => {
	// 		if (field.type === this.inputBuilderTypes.DROPDOWN_LIST) {
	// 			const selectedOption: Option[] =
	// 				field.options?.filter(option => option._id === field.answer?.[0]) || [];
	// 			field.answer = [selectedOption.pop()?.option || ''];
	// 		}
	// 	});
	// }

	openJobPostSubmit(): void {
		this.router.navigate(['/admin/man-power-plan/edit-vacancy/', this.jobDetails._id]);
	}

	downloadFile(key: string): void {
		viewFile({ fileKey: key });
	}

	getJobDetails(id: null | string): any {
		this.jobSeekerJobsService.getJobDetails(id).subscribe(
			data => {
				this.jobDetails = data;
				this.isLoadingData = false;
				const internalHiringType = this.jobDetails?.extra_details?.internal_hiring;
				if (internalHiringType) {
					this.getGeneralProvisionContent({ internalHiringType });
				}
				this.init();
				this.statusBackground = this.getStatusBackground();
				this.isJobPublished = this.jobDetails?.latest_status?.status?.name?.includes('Published');
				this.checkIfAutoApplyAndOpenApplyModal();
			},
			() => {
				this.isLoadingData = false;
			},
		);
	}

	routeToViewApplicants(): void {
		this.router.navigate([`/admin/talent-acquisition/application/${this.jobDetails._id}`]);
	}
	getStatusBackground(): string {
		const status = this.jobDetails?.latest_status?.status?.name?.split(' - ')?.[1];
		if (status === 'Pending') {
			return 'bg-warning-10';
		} else if (status === 'Approved' || status === 'Active') {
			return 'bg-success-10';
		} else if (status === 'Rejected' || status === 'Expired' || status === 'Cancelled') {
			return 'bg-danger-10';
		} else {
			return 'bg-gray-700-light';
		}
	}

	takeJobsAction({ jobId, action, reason }: { jobId: string; action: string; reason?: string }): void {
		this.isLoading = true;
		this.multiEmployerService.jobsAction({ jobId, action, ...(reason && { reason }) }).subscribe(
			() => {
				this.getJobDetails(this.jobId);
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	approveJob(): void {
		this.takeJobsAction({ jobId: this.jobDetails._id, action: EMPLOYER_JOBS_ACTIONS.APPROVE_EMPLOYER_JOB });
	}

	openRejectModal(): void {
		const modalReference = this.modalService.open(ReasonInputModalComponent);
		modalReference.componentInstance.config = {
			labels: {
				textAreaLabel: 'talent_acquisition.reject_reason',
				confirmButtonLabel: 'talent_acquisition.reject',
				cancelButtonLabel: 'talent_acquisition.cancel',
			},
			validation: {
				required: true,
				min: 10,
				max: 255,
			},
		};
		modalReference.componentInstance.enableNotifyCandidate = false;
		modalReference.result.then(
			(result: { comment: string }) => {
				if (result) {
					this.takeJobsAction({
						jobId: this.jobDetails._id,
						action: EMPLOYER_JOBS_ACTIONS.REJECT_EMPLOYER_JOB,
						reason: result.comment,
					});
				}
			},
			() => {},
		);
	}

	getFormattedJobDetail({ key }: { key: 'job_description' | 'job_requirements' }): string {
		const jobDetailHtmlContent =
			this.jobDetails?.translations?.[this.currentUserLanguage]?.[key] || this.jobDetails?.extra_details?.[key];

		return this.jobsV2Service.getFormattedJobDetail({ jobDetailHtmlContent: jobDetailHtmlContent ?? '' });
	}

	setFormattedJobDetails(): void {
		this.jobDescription = this.getFormattedJobDetail({ key: 'job_description' });
		this.jobRequirements = this.getFormattedJobDetail({ key: 'job_requirements' });
	}

	get paidCurrency(): string {
		return decodeHtmlEntities({ str: this.jobDetails?.paid_apply?.currency?.abbreviation || '' });
	}

	checkIfAutoApplyAndOpenApplyModal(): void {
		if (this.route.snapshot.queryParamMap.get('autoApply') !== '1') {
			return;
		}
		if (!this.isCurrentUserLoggedIn || !this.canApply) {
			return;
		}
		this.applyJob();
	}

	private getSearchParams({ withAutoApply }: { withAutoApply?: boolean }): string {
		const params = new URLSearchParams(window.location.search);
		if (withAutoApply) {
			params.set('autoApply', '1');
		}
		return `?${params.toString()}`;
	}
}
