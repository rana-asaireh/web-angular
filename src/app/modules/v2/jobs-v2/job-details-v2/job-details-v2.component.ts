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
import { JobExtraFieldInput } from '@shared/models/job-extra-fields.model';
import { JobPostGETModel, OrgStructureUnit } from '@shared/models/job-post.model';
import { Language } from '@shared/models/languages.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { MetaService } from '@shared/services/meta.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { JobQuestionnaireModalComponent } from '../../../job-seeker/jobs/job-questionnaire-modal/job-questionnaire-modal.component';
import { JobSeekerJobsService } from '../../../job-seeker/jobs/job-seeker-jobs.service';
import { downloadFile } from '@shared/utilities/download-file';
import { FIXED_ROLES } from '@shared/constants/roles';
import { scrollToInvalidInput } from '@shared/utilities/scroll-to';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { EMPLOYER_JOBS_ACTIONS } from '@shared/constants/employer';
import { MultiEmployerService } from '@v2/multi-Employer/service/multi-employer.service';
import { SocialButtonsComponent } from '@shared/components/social-buttons/social-buttons.component';
import { getAlpha } from '@shared/utilities/url';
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
	extraFields: JobExtraFieldInput[] | undefined = [];
	USER_TYPES = USER_TYPES;
	websiteSettingsData!: WebsiteSettings;
	canApply = false;
	canShare = false;
	isAllShareOptionsOff = false;
	levels: { name: string; id: string; selectedUnits: any[]; unitsStr: string }[] = [];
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

	init(): void {
		this.canShowDetails =
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isSiteManager() ||
			this.currentUserService.isSiteEmployer();

		this.isJobSeeker = this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER;

		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.websiteSettingsData = settings;
			this.isAllShareOptionsOff = this.websiteSettingsService.isAllSharingOptionsOff(settings);
			this.canShowJobStatus =
				this.canShowDetails ||
				(this.isJobSeeker && settings.job_seeker_can_see_current_process_stage && !!this.jobDetails?.applied);
		});
		this.isCurrentUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();

		this.formatExtraFields();
		// translate main sections
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			Object.values(JOB_DETAILS_FIELDS).map((value: string) => {
				if (value === JOB_DETAILS_FIELDS.LANGUAGES) {
					this.jobDetails.preferable.languages.forEach((language: Language) => {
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
		const currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.jobDetails?.basic_details?.org_structure_units?.forEach((orgStructureUnit: OrgStructureUnit) => {
			orgStructureUnit.name = this.translateField(orgStructureUnit, 'name', currentLanguage);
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
					this.jobDetails.preferable,
				);
			});
			this.getMainInfoList();
		}
		this.updateMeta(this.jobDetails);
		this.initRoles();
		this.findActiveStatus(this.jobDetails);
		if (this.canShowDetails) {
			this.fillOrgStructureLevels();
			this.recruiters = this.orgStructureService.fillRecruiters(this.jobDetails);
			this.hiringManagers = this.orgStructureService.fillHiringMangers(this.jobDetails);
		}
		this.daysToClose = this.multiEmployerService.clacDaysToClose({
			expiryDate: this.jobDetails?.extra_details?.expiry_date,
		});
		this.agencies = this.getAgenciesString();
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

		this.getJobDetails(this.jobId);
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.isNewWindowTab = window.history.length === 1;
	}

	getAgenciesString(): string {
		const agencies: string[] = [];
		this.jobDetails.shared_with?.forEach(agency => {
			agencies.push(agency.agency?.name || '');
		});
		return agencies.join(`${this.translateService.instant('others.comma')} `);
	}

	formatExtraFields(): void {
		this.extraFields = this.jobDetails?.job_extra_fields?.map(field => {
			field.values = field?.values?.map((value: any) => {
				const currentValue = { value: '', comment: '' };
				if (value?.option) {
					currentValue.value = value.option;
				} else if (value?.translations) {
					value = value.translations?.[this.currentUserService.getCurrentLanguage().toUpperCase()];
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
				field.visible_to_jobseeker,
		);
	}

	addSelectedUnits(): void {
		for (const unit of this.jobDetails.basic_details.org_structure_units) {
			if (unit.level) {
				const level = this.getLevelById((unit.level as any)._id);
				if (level) {
					level.selectedUnits.push({ name: unit.name, id: unit._id });
					this.formatUnits(level);
				}
			}
		}
	}

	getLevelById(id: string): any {
		for (const level of this.levels) {
			if (level.id === id) {
				return level;
			}
		}
	}

	formatUnits(level: any): void {
		if (level.selectedUnits.length === 0) {
			level.unitsStr = '';
			return;
		}
		const arr = [];
		for (const unit of level.selectedUnits) {
			arr.push(unit.name);
		}
		level.unitsStr = ':' + arr.join(', ');
	}

	fillOrgStructureLevels(): void {
		this.jobDetails?.basic_details?.org_structure_units.forEach(orgUnit => this.levels.push(orgUnit.level as any));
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
				content: data?.extra_details?.job_description.replace(/<\/?[^>]+(>|$)/g, ''),
			},
			{ property: 'og:' + META_TAGS_NAMES.TITLE, content: data?.basic_details?.title },
			{
				property: 'og:' + META_TAGS_NAMES.DESCRIPTION,
				content: data?.extra_details?.job_description.replace(/<\/?[^>]+(>|$)/g, ''),
			},
			{ property: 'og:' + META_TAGS_NAMES.TYPE, content: 'article' },
			{
				property: 'og:' + META_TAGS_NAMES.URL,
				content: window.location.origin + '/jobs/details/' + data?._id,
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
				this.router.navigate(['/job-seeker']);
				return;
			}
			// if questionnaire answer required
			if (
				this.jobDetails.questionnaire &&
				this.jobDetails.questionnaire._id &&
				!this.jobDetails.questionnaire.deleted
			) {
				this.openQuestionModal();
			} else {
				this.openConfirmationModal();
			}
		} else {
			const urlTree = this.router.createUrlTree(['/auth'], {
				queryParams: {
					returnUrl: `/job-seeker/jobs/details/${this.jobId}`,
				},
				queryParamsHandling: 'merge',
			});
			this.router.navigateByUrl(urlTree.toString());
		}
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

		this.inputBuilderModalReference.componentInstance.questionnaireId = this.jobDetails.questionnaire._id;
		this.inputBuilderModalReference.result.then(
			(questionnaireAnswers: DynamicInput) => {
				this.sendApplyRequest(questionnaireAnswers);
			},
			() => {},
		);
	}

	sendApplyRequest(questionnaireAnswers: DynamicInput | null = null): void {
		this.jobSeekerJobsService.applyForJob(this.jobId, questionnaireAnswers).subscribe(
			() => {
				this.jobDetails.applied = true;
				this.isLoading = false;
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	openSocialSharePopup(): void {
		const modal = this.modalService.open(SocialButtonsComponent, { size: 'lg' });
		modal.componentInstance.jobPostId = this.jobDetails._id;
		modal.componentInstance.url = window.location.origin + getAlpha() + '/jobs/details/' + this.jobDetails._id;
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
		return !(this.jobDetails?.hidden_fields && this.jobDetails.hidden_fields[item.label] === false);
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
	showValue(value: any): string {
		if (value?.option) {
			return value.option;
		} else if (value?.translations) {
			value = value.translations?.[this.currentUserService.getCurrentLanguage().toUpperCase()];
			return value?.job_seeker || value?.job_post;
		}
		return value;
	}

	checkSharingOptions(): void {
		if (this.websiteSettingsData?.social_media) {
			const {
				show_facebook_icon,
				show_twitter_icon,
				show_whatsapp_icon,
				show_linkedIn_icon, // eslint-disable-line  @typescript-eslint/naming-convention
			} = this.websiteSettingsData?.social_media;
			if (!show_facebook_icon && !show_twitter_icon && !show_whatsapp_icon && !show_linkedIn_icon) {
				// eslint-disable-line  @typescript-eslint/naming-convention
				this.isAllShareOptionsOff = true;
			}
		}
	}
	getOrgStructureUnitsName(): string {
		let orgStructureUnits = '';
		this.jobDetails?.basic_details?.org_structure_units?.forEach(unit => {
			if (this.jobDetails.hidden_fields?.org_structure_units?.includes(unit._id)) {
				orgStructureUnits += unit?.name + ' , ';
			}
		});
		// to remove last comma with it's space
		orgStructureUnits = orgStructureUnits.slice(0, orgStructureUnits.length - 2);
		return orgStructureUnits;
	}
	translateField(item: any, key: string, language: string): string {
		return item.translations?.[language]?.[key] || item.name;
	}

	openJobPostSubmit(): void {
		this.router.navigate(['/admin/man-power-plan/edit-vacancy/', this.jobDetails._id]);
	}

	downloadFile(key: string): void {
		downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(key)), key);
	}

	getJobDetails(id: null | string): any {
		this.jobSeekerJobsService.getJobDetails(id).subscribe(
			data => {
				this.jobDetails = data;
				this.isLoadingData = false;
				this.init();
				this.statusBackground = this.getStatusBackground();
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
}
