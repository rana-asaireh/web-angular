import { Component, OnInit } from '@angular/core';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Pagination } from '@shared/models/pagination.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Applicant, Applicants, SelectionAction } from '@shared/models/applicant';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PermissionsService } from '../services/permissions.service';
import { Admin } from '@shared/models/admin.model';
import { Stage } from '@shared/models/stages.model';
import { JobPost } from '@shared/models/job-post-item.model';
import { Filters, FilterValueSchema } from '@shared/models/filterAccordionSection.model';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobQuestionsFilterResult } from '@shared/models/job-questions.model';
import { InterviewActionComponent } from 'src/app/modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/interview-action-form/interview-action-form.component';
import { getInterviewPayloadSlots } from '@shared/utilities/interview-utils';
import { dateToTimeZoneUTC } from '@shared/utilities/dates';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { Subscription } from 'rxjs';
import { ElasticResponse } from '@shared/models/elastic.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { TalentAcquisitionFiltersServiceService } from '../talent-acquisition-filters/talent-acquisition-filters-service.service';
import { FIXED_ROLES } from '@shared/constants/roles';
import {
	BULK_FEEDBACK_SELECTION_CRITERIA,
	getPaginationInitials,
	TOAST_DEFAULT_DELAY,
} from '@shared/constants/general';
import { INPUT_BUILDER_TYPES, LIMIT_10 } from '@shared/constants/inputs';
import { APPLICATION_STAGES, BULK_ACTIONS, MEETING_LINK_SOURCE, MEETING_LINK_TYPES } from '@shared/constants/stages';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-stages',
	templateUrl: './stages.component.html',
	styleUrls: ['./stages.component.scss'],
})
export class StagesComponent implements OnInit {
	stagesList: Stage[] = [];
	actions: string[] = [];
	applicantsList!: Applicants;
	jobId = '';
	jobDetails!: JobPost;
	jobRecruiters: Admin[] = [];
	formGroup: FormGroup = new FormGroup({});
	pagination: Pagination = getPaginationInitials();
	defaultStage = {
		_id: '',
		name: APPLICATION_STAGES.APPLICATION,
		total_job_applications: 0,
		actions: [],
		order: 0,
		fixed_name: '',
		fixed: false,
		skippable: false,
		deletable: false,
		applications_count: 0,
		deleted: false,
		final_stage: false,
		count: 0,
	};
	numberOfApplications: DynamicInput = {
		key: 'sort_applicants_by',
		label: '',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		placeholder: 'talent_acquisition.number_of_applications',
		options: [
			{ _id: '10', option: '10' },
			{ _id: '25', option: '25' },
			{ _id: '50', option: '50' },
		],
		config: {
			hideTopLabel: true,
			classes: 'w-100',
		},
	};
	activeStage: Stage = this.defaultStage;
	defaultCurrency = '';
	selectedApplicantsIds: string[] = [];
	selectedApplicantsIdsForBulkInterview: string[] = [];
	filters: Filters | null = null;
	searchQuery: {
		page?: number;
		job_post?: string;
		stage?: string;
		questionnaire_filters?: string;
		limit?: number;
		page_load?: boolean;
	} = {};
	websiteSettings!: WebsiteSettings;
	questionnaireFilters: JobQuestionsFilterResult | undefined;
	leftSideFilterFormValue: any = {};
	filterSchema: FilterValueSchema[] = [];
	urlParams: any = {};
	isLoading = false;
	selectedAll = false;
	interviewStage = false;
	selectionActions: SelectionAction[] = [];
	selectionBarInfo: { stage_id?: string; job_post?: string } = {};
	msalAuthSubscription!: Subscription;
	zoomAuthSubscription!: Subscription;
	jobApplicationInterview: { application: Applicant; activeInterview: boolean }[] = [];
	searchData!: ElasticResponse;
	selectedStageInUrl = '';
	applicationsLimits = LIMIT_10;
	stageUpdated = false;
	lang!: string;
	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		public route: ActivatedRoute,
		private router: Router,
		private websiteSettingsService: WebsiteSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
		public modalService: NgbModal,
		private processFilterService: ProcessFiltersService,
		private permissionsService: PermissionsService,
		private currentUserService: CurrentUserService,
		private authService: AuthService,
		private talentAcquisitionFiltersServiceService: TalentAcquisitionFiltersServiceService,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.jobId = params.get('jobId') as string;
			if (this.jobId) {
				this.getJobDetails(this.jobId, true);
			}
		});
		this.lang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.getWebsiteSettings();
	}

	getJobDetails(jobId: string, isOnLoad = false): void {
		this.talentAcquisitionService.getJobPostById(jobId).subscribe(data => {
			this.jobDetails = data;
			this.urlParams = this.processFilterService.processFilters([], isOnLoad);
			this.setupStagesList(data.stages_clone);
			this.onPageLoadConfig();
		});
	}

	onPageLoadConfig(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const newSelectedStageInUrl = (params.get('selected-stage') as string) || '';
			this.activeStage = this.stagesList.find(stage => stage._id === newSelectedStageInUrl) || this.defaultStage;
			const newSelectedPageInUrl = +(params.get('selected-page') || '1');
			this.pagination.page = newSelectedPageInUrl;
			this.selectedStageInUrl = newSelectedStageInUrl;
			this.getApplicantsList(this.jobId, this.activeStage?._id, this.pagination.page, this.urlParams);
		});
	}

	candidateMovedToNextStage(): void {
		this.getJobDetails(this.jobId, true);
	}

	loadJobRecruiters(jobRecruiters: Admin[]): void {
		this.jobRecruiters = jobRecruiters;
		/* here job recruiters are passed to the service to avoid reloading the job post each time the check is needed
		   the recruiters are used to make sure that when the admin is a hiring manager and a recruiter, the admin is given
		   access correctly */
		if (!this.permissionsService.hasAccessToAllStages(this.jobRecruiters)) {
			// this means this is the hiring manager of the job
			// show only the download cv action
			this.actions.push('show_applicant_cv');
		} else {
			this.actions = [];
		}
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.defaultCurrency = settings.default_currency;
			this.websiteSettings = settings;
		});
	}

	setupStagesList(stages: any): void {
		let totalCount = 0;
		// always add new static stage at the beginning applications
		stages?.forEach((stage: any) => {
			totalCount += stage.applications_count;
		});

		stages?.unshift({
			name: 'Applications',
			applications_count: totalCount,
			fixed_name: APPLICATION_STAGES.APPLICATION,
		});

		this.stagesList = stages;

		this.activeStage = this.stagesList.find(stage => stage._id === this.selectedStageInUrl) || this.defaultStage;

		this.interviewStage =
			this.activeStage?.actions?.some(action => action.name === APPLICATION_STAGES.INTERVIEW) || false;
	}

	getStage(actionName: string): Stage | null {
		for (const stageObj of this.stagesList) {
			if (stageObj.actions) {
				for (const action of stageObj.actions) {
					if (action.name === actionName) {
						return stageObj;
					}
				}
			}
		}
		return null;
	}

	stageSelected(stage: Stage): void {
		this.stageUpdated = true;
		const oldStage = this.activeStage;
		this.urlParams = this.processFilterService.processFilters([], true);
		this.selectedApplicantsIds = [];
		this.selectedApplicantsIdsForBulkInterview = [];
		this.selectionActions = [];
		this.activeStage = stage;
		this.selectionBarInfo = { stage_id: stage._id, job_post: this.jobId };
		this.interviewStage =
			this.activeStage?.actions?.some(action => action.name === APPLICATION_STAGES.INTERVIEW) || false;
		if (this.interviewStage) {
			this.selectionActions.push({
				key: BULK_ACTIONS.INTERVIEW,
				label: 'talent_acquisition.bulk_interview',
				roles: [FIXED_ROLES.recruiter.key],
			});
		}
		this.updateURL(oldStage !== stage);
		// loading applications will happen in queryParamMap watcher
	}

	updateURL(isNewStage: boolean = false, params?: any): void {
		// add stage to the url
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: {
				'selected-stage': this.activeStage._id,
				'selected-page': isNewStage ? 1 : this.pagination.page,
				...params,
			},
		});
	}

	getApplicantsList(
		jobId: string,
		stageId: string = '',
		page: number = 1,
		params: { lang: string } = { lang: LANGUAGE.EN },
	): void {
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			params.lang = this.currentUserService.getCurrentLanguage();
		}
		this.searchQuery = {
			page: page || 1,
			limit: this.applicationsLimits,
			job_post: jobId || '',
			...(this.questionnaireFilters?.filters.length && {
				questionnaire_filters: JSON.stringify(this.questionnaireFilters),
			}),
			...params,
			...this.route.snapshot.queryParams,
		};
		if (stageId) {
			this.searchQuery = {
				...this.searchQuery,
				stage: stageId,
			};
		}

		this.talentAcquisitionService
			.getApplicantsList({ ...this.searchQuery, page_load: this.stageUpdated })
			.subscribe((data: any) => {
				this.stageUpdated = false;
				this.searchData = JSON.parse(JSON.stringify(data));
				const response = this.processFilterService.parseResponse({ data, page });
				this.filters = response.filters;
				this.applicantsList = response.responseData;
				if (this.selectedAll) {
					this.setAllSelected(true);
				}
				this.setPagination(this.applicantsList.page, data?.hits?.total?.value, this.applicationsLimits);
			});
		if (this.interviewStage) {
			this.loadApplicationActiveInterview();
		}
	}

	numberOfApplicationsToShow($event: any): void {
		this.applicationsLimits = parseInt($event.event.id, 10);
		if (Number.isNaN(this.applicationsLimits)) {
			this.applicationsLimits = LIMIT_10;
		}
		if (this.applicationsLimits > LIMIT_10) {
			this.pagination.page = 1;
		}
		this.getApplicantsList(this.jobId, this.activeStage?._id, undefined, this.urlParams);
	}

	setPagination(page: number = 1, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(page: any): void {
		this.setPagination(page, this.pagination.collectionSize, this.pagination.pageSize);
		this.updateURL();
	}

	cvUploaded(formData: any): void {
		if (this.jobId) {
			const candidateCvData = {
				jobseeker: formData,
				job_post: this.jobId,
			};
			this.isLoading = true;
			this.talentAcquisitionService.uploadCandidateCV(candidateCvData).subscribe(
				() => {
					this.stagesList[0].applications_count++;
					this.isLoading = false;
					this.toastService.show(
						this.translateService.instant('talent_acquisition.new_job_seeker_has_been_created'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);

					this.closeModal();
					this.updateURL(true, this.urlParams);
				},
				_ => (this.isLoading = false),
			);
		}
	}

	sortApplicantsClicked($event: any): void {
		this.urlParams = {
			...this.urlParams,
			sort: $event.rank ? `${$event.rank}:${$event.sortType}` : null,
		};
		this.updateURL(true, this.urlParams);
	}

	questionnaireFilterSubmitted(questionnaireFilters: JobQuestionsFilterResult): void {
		this.questionnaireFilters = questionnaireFilters;
		if (this.leftSideFilterFormValue) {
			this.leftSideFilterFormValue.isOnLoad = false;
		}
		this.filter(this.leftSideFilterFormValue);
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	applicantToggled(applicantData: string): void {
		if (this.selectedAll) {
			// if select all, we add prefix for id to indicate that this IDS is excluded from the selections.
			applicantData = 'EX-' + applicantData;
		}

		const selectedApplicationIndex = this.selectedApplicantsIds.findIndex((id: string) => {
			return applicantData === id;
		});

		if (selectedApplicationIndex < 0) {
			this.selectedApplicantsIds.push(applicantData);
		} else {
			this.selectedApplicantsIds.splice(selectedApplicationIndex, 1);
		}
		this.selectedApplicantsIds = [...this.selectedApplicantsIds];
	}

	bulkFeedbackSubmitted($event: {
		filter: string;
		selectedStage: string;
		selectionCriteria: string;
		range: { from: number; to: number };
		rejection_reason?: string;
		reason?: string;
		caused_by?: string;
		notify_candidate?: boolean;
	}): void {
		const params = {};
		if ($event.filter) {
			params[`${$event.filter}_from`] = $event.range.from;
			params[`${$event.filter}_to`] = $event.range.to;
		}

		if (
			$event.selectionCriteria === BULK_FEEDBACK_SELECTION_CRITERIA.SELECTED_CANDIDATES &&
			!this.selectedAll &&
			!this.selectedApplicantsIds?.length
		) {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.please_select_applications_first'),
				{
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			return;
		}

		const bulkFeedbackData = {
			new_application_stage: $event.selectedStage,
			current_application_stage: this.activeStage._id,
			job_post: this.jobId,
			selection_criteria: $event.selectionCriteria,
			selected_applications: this.selectedApplicantsIds,
			all_applications: !!this.selectedAll,
			search_query: this.searchQuery,
			rejection_reason: $event.rejection_reason,
			reason: $event.reason,
			caused_by: $event.caused_by,
			notify_candidate: $event.notify_candidate,
		};
		this.closeModal();
		this.talentAcquisitionService.submitBulkFeedback(params, bulkFeedbackData).subscribe(() => {
			this.toastService.show(this.translateService.instant('talent_acquisition.candidate_s_moved_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			// refresh the stages
			this.getJobDetails(this.jobId);
			this.formGroup.patchValue({
				selectFirstPage: false,
				selectAllPagesInput: false,
			});
			this.selectedApplicantsIds = [];
		});
	}

	filter(formGroupValue: any): void {
		if (formGroupValue?.isOnLoad) {
			return;
		}
		formGroupValue = formGroupValue?.formValue;
		this.leftSideFilterFormValue = formGroupValue;
		this.filterSchema = [
			{
				name: 'registration_form',
				control: formGroupValue?.registration_form,
			},
			{
				name: 'country',
				control: formGroupValue?.location?.country,
			},
			{
				name: 'city',
				control: formGroupValue?.location?.city,
			},
			{
				name: 'functional_area',
				control: formGroupValue?.professionalInformation?.functionalAreas,
			},
			{
				name: 'functionalAreas',
				control: formGroupValue?.professionalInformation?.functionalAreas,
			},
			{
				name: 'sector',
				control: formGroupValue?.professionalInformation?.sectors,
			},
			{
				name: 'sectors',
				control: formGroupValue?.professionalInformation?.sectors,
			},
			{
				name: 'highestEducation',
				control: formGroupValue?.educationalInformation?.highestEducation,
			},
			{
				name: 'highest_education',
				control: formGroupValue?.educationalInformation?.highestEducation,
			},
			{
				name: 'jobTypes',
				control: formGroupValue?.professionalInformation?.jobTypes,
			},
			{
				name: 'current_job_type',
				control: formGroupValue?.professionalInformation?.jobTypes,
			},
			{
				name: 'experienceLevels',
				control: formGroupValue?.professionalInformation?.experienceLevels,
			},
			{
				name: 'experience_level',
				control: formGroupValue?.professionalInformation?.experienceLevels,
			},
			{
				name: 'notice_period',
				control: formGroupValue?.professionalInformation?.notice_period,
			},
			{
				name: 'studyMajorsList',
				control: formGroupValue?.educationalInformation?.studyMajorsList,
			},
			{
				name: 'study_field',
				control: formGroupValue?.educationalInformation?.studyMajorsList,
			},
			{
				name: 'languages',
				control: formGroupValue?.educationalInformation?.languages,
			},
			{
				name: 'nationalities',
				control: formGroupValue?.demographicallyInformation?.nationalities,
			},
			{
				name: 'nationality',
				control: formGroupValue?.demographicallyInformation?.nationalities,
			},
			{
				name: 'visaStatuses',
				control: formGroupValue?.demographicallyInformation?.visaStatuses,
			},
			{
				name: 'visa_status',
				control: formGroupValue?.demographicallyInformation?.visaStatuses,
			},
			{
				name: 'gender',
				control: formGroupValue?.demographicallyInformation?.gender,
			},
			{
				name: 'marital_status',
				control: formGroupValue?.demographicallyInformation?.maritalStatuses,
			},
			{
				name: 'maritalStatuses',
				control: formGroupValue?.demographicallyInformation?.maritalStatuses,
			},
			{
				name: 'years_of_experience_from',
				control: formGroupValue?.professionalInformation?.years_of_experience?.from,
				single: true,
			},
			{
				name: 'years_of_experience_to',
				control: formGroupValue?.professionalInformation?.years_of_experience?.to,
				single: true,
				limit: formGroupValue?.professionalInformation?.years_of_experience?.toEqualsMax,
			},
			{
				name: 'matching_score_from',
				control: formGroupValue?.professionalInformation?.matching_score?.from,
				single: true,
			},
			{
				name: 'matching_score_to',
				control: formGroupValue?.professionalInformation?.matching_score?.to,
				single: true,
				limit: formGroupValue?.professionalInformation?.matching_score?.toEqualsMax,
			},
			{
				name: 'salary_from',
				control: formGroupValue?.professionalInformation?.salary?.from,
				single: true,
			},
			{
				name: 'salary_to',
				control: formGroupValue?.professionalInformation?.salary?.to,
				single: true,
				limit: formGroupValue?.professionalInformation?.salary?.toEqualsMax,
			},
			{
				name: 'expected_salary_from',
				control: formGroupValue?.professionalInformation?.expected_salary?.from,
				single: true,
			},
			{
				name: 'expected_salary_to',
				control: formGroupValue?.professionalInformation?.expected_salary?.to,
				single: true,
				limit: formGroupValue?.professionalInformation?.expected_salary?.toEqualsMax,
			},
			{
				name: 'company_name',
				control: formGroupValue?.professionalInformation?.companyName,
				single: true,
			},
			{
				name: 'companyName',
				control: formGroupValue?.professionalInformation?.companyName,
				single: true,
			},
			{
				name: 'university',
				control: formGroupValue?.educationalInformation?.university,
				single: true,
			},
			{
				name: 'age_from',
				control: formGroupValue?.demographicallyInformation?.age?.from,
				single: true,
			},
			{
				name: 'age_to',
				control: formGroupValue?.demographicallyInformation?.age?.to,
				single: true,
				limit: formGroupValue?.demographicallyInformation?.age?.toEqualsMax,
			},
			{
				name: 'name',
				control: formGroupValue?.personalInformation?.name,
				single: true,
			},
			{
				name: 'mobileNumber',
				control: formGroupValue?.personalInformation?.mobileNumber,
				single: true,
			},
			{
				name: 'mobile',
				control: formGroupValue?.personalInformation?.mobileNumber,
				single: true,
			},
			{
				name: 'email',
				control: formGroupValue?.personalInformation?.email,
				single: true,
			},
			{
				name: 'national_id',
				control: formGroupValue?.personalInformation?.nationalNumber,
				single: true,
			},
			{
				name: 'referenceIdNumber',
				control: formGroupValue?.personalInformation?.referenceIdNumber,
				single: true,
			},
			{
				name: 'reference_id',
				control: formGroupValue?.personalInformation?.referenceIdNumber,
				single: true,
			},
			{
				name: 'drivingLicense',
				control: formGroupValue?.otherInformation?.drivingLicense,
				single: true,
			},
			{
				name: 'driving_license',
				control: formGroupValue?.otherInformation?.drivingLicense,
				single: true,
			},
			{
				name: 'elevatorPitch',
				control: formGroupValue?.otherInformation?.elevatorPitch,
				single: true,
			},
			{
				name: 'elevator_pitch',
				control: formGroupValue?.otherInformation?.elevatorPitch,
				single: true,
			},
			{
				name: 'profilePicture',
				control: formGroupValue?.otherInformation?.profilePicture,
				single: true,
			},
			{
				name: 'profile_pic',
				control: formGroupValue?.otherInformation?.profilePicture,
				single: true,
			},
			{
				name: 'lastActive',
				control: formGroupValue?.otherInformation?.lastActive,
				single: true,
			},
			{
				name: 'last_active_in_days',
				control: formGroupValue?.otherInformation?.lastActive,
				single: true,
			},
			{
				name: 'agency',
				control: formGroupValue?.agency,
			},
			{
				name: 'term',
				control: formGroupValue?.query,
				single: true,
			},
			{
				name: 'active_complete',
				control: formGroupValue?.status?.active_complete,
				single: true,
			},
			{
				name: 'active_incomplete',
				control: formGroupValue?.status?.active_incomplete,
				single: true,
			},
			{
				name: 'inactive',
				control: formGroupValue?.status?.inactive,
				single: true,
			},
			{
				name: 'from_internal_database',
				control: formGroupValue?.status?.from_internal_database,
				single: true,
			},
			{
				name: 'grading_system',
				control: formGroupValue?.educationalInformation?.grading_system,
				single: true,
			},
			{
				name: 'education_grade_from',
				control: formGroupValue?.educationalInformation?.education_grade_from,
				single: true,
			},
			{
				name: 'education_grade_to',
				control: formGroupValue?.educationalInformation?.education_grade_to,
				single: true,
			},
			...this.talentAcquisitionFiltersServiceService.getInternalDatabaseFilterValues(formGroupValue),
		];
		this.urlParams = this.processFilterService.processFilters(this.filterSchema);
		this.updateURL(true, this.urlParams);
	}

	reset(): void {
		this.applicationsLimits = 10;
		this.selectedApplicantsIds = [];
		this.selectedAll = false;
		this.setAllSelected(false);
		this.formGroup.reset();
		this.urlParams = {};
		this.processFilterService.resetURLExceptActiveTab();
	}

	onSelectFirstPage(event: { checked: boolean }): void {
		this.selectedAll = false;
		this.selectedApplicantsIds = [];
		this.setAllSelected(event.checked);
		if (!event.checked) {
			this.selectedApplicantsIds = [];
		}
	}

	onSelectAllPages(event: { checked: boolean }): void {
		this.selectedAll = event.checked;
		this.selectedApplicantsIds = [];
		this.setAllSelected(event?.checked || false);
	}

	loadApplicationActiveInterview(): void {
		this.applicantsList?.docs.forEach((application: Applicant) => {
			const activeInterview = this.loadActiveInterviewAndEvaluationResults(
				application._id,
				application.current_stage.stage._id,
			);
			this.jobApplicationInterview.push({ application, activeInterview });
		});
	}

	setAllSelected(selected: boolean): void {
		this.applicantsList?.docs.forEach((application: Applicant) => {
			if (selected && !this.selectedAll) {
				this.selectedApplicantsIds.push(application._id);
				if (
					application.current_stage.stage._id !== application.interview_slot_object?.stage ||
					!application.interview_slot_object
				) {
					if (
						!application.interview ||
						application.current_stage.stage._id !== application.interview_object?.stage
					) {
						this.selectedApplicantsIdsForBulkInterview.push(application._id);
					}
				}
			}
			application.selected = selected;
		});
	}

	loadActiveInterviewAndEvaluationResults(applicationId: string, stageId: string): boolean {
		let hasActiveInterview = false;
		this.talentAcquisitionService
			.getInterviews({ active_interview: 'active' }, applicationId, '', stageId)
			.subscribe(activeInterview => {
				const responseData = this.processFilterService.parseResponse({ data: activeInterview, page: 1 })
					.responseData;
				hasActiveInterview = responseData.docs.length;
			});
		return hasActiveInterview;
	}

	selectionActionSubmit(event: { action: string; data: any }): void {
		const numberOfInterviewees = this.numberOfApplicationWithActiveInterview(this.selectedApplicantsIds);
		const allowedSelectedIds = this.selectedApplicantsIds.length - numberOfInterviewees;
		if (event.action === BULK_ACTIONS.INTERVIEW) {
			if (!allowedSelectedIds) {
				this.toastService.show('talent_acquisition.cant_bulk_interview_msg', {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				return;
			}
			this.openBulkInterview(allowedSelectedIds);
		}
	}

	openBulkInterview(allowedSelectedIds: number): void {
		const modalReference = this.modalService.open(InterviewActionComponent, {
			size: 'lg',
			centered: true,
		});
		modalReference.componentInstance.editMode = true;
		modalReference.componentInstance.bulkInterview = true;
		modalReference.componentInstance.fullWidth = true;
		modalReference.componentInstance.selectedInterviewees = allowedSelectedIds;
		modalReference.result
			.then(interviewData => {
				this.doBulkInterview({
					interview_details: interviewData,
					applications: this.selectedApplicantsIdsForBulkInterview,
				});
			})
			.catch(() => {});
	}

	numberOfApplicationWithActiveInterview(applications: string[]): number {
		let numberOfApplicationWithActiveInterview = 0;
		applications.forEach(application => {
			const jobApplication = this.applicantsList.docs.find(applicant => applicant._id === application);
			if (
				(jobApplication?.interview &&
					jobApplication.interview_object?.stage === jobApplication?.current_stage.stage._id) ||
				jobApplication?.interview_slot_object?.stage === jobApplication?.current_stage.stage._id
			) {
				numberOfApplicationWithActiveInterview++;
			}
		});
		return numberOfApplicationWithActiveInterview;
	}

	doBulkInterview(data: any): void {
		if (
			this.websiteSettings?.zoom_settings?.enabled &&
			data.interview_details.meetingLinkType === MEETING_LINK_TYPES.ZOOM &&
			data.interview_details.meetingLinkSource === MEETING_LINK_SOURCE.GENERATED
		) {
			if (this.zoomAuthSubscription) {
				this.zoomAuthSubscription.unsubscribe();
			}
			this.zoomAuthSubscription = this.authService
				.zoomAuth(this.websiteSettings.zoom_settings.required_fields.client_id)
				.subscribe(
					code => {
						this.authService.sendZoomCodeAuth(code).subscribe(
							(result: {
								data: {
									access_token: string;
									token_type: string;
									expires_in: number;
									scope: string;
								};
							}) => {
								data.interview_details.access_token = result.data.access_token;
								this.submitBulkInterview(data);
							},
						);
					},
					error => {
						this.toastService.show(this.translateService.instant(error), {
							classname: 'bg-danger text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
					},
				);
		} else if (
			this.websiteSettings?.msteams_settings?.enabled &&
			data.interview_details.meetingLinkType === MEETING_LINK_TYPES.MICROSOFT_TEAMS &&
			data.interview_details.meetingLinkSource === MEETING_LINK_SOURCE.GENERATED
		) {
			if (this.msalAuthSubscription) {
				this.msalAuthSubscription.unsubscribe();
			}
			this.msalAuthSubscription = this.authService
				.microsoftAuth(this.websiteSettings.msteams_settings.required_fields?.client_id)
				.subscribe(
					(response: { accessToken: string }) => {
						data.interview_details.access_token = response.accessToken;
						this.submitBulkInterview(data);
					},
					error => {
						this.toastService.show(error?.message, {
							classname: 'bg-danger text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
					},
				);
		} else {
			this.submitBulkInterview(data);
		}
	}

	submitBulkInterview(data: any): void {
		const endsAt = dateToTimeZoneUTC(
			Date.UTC(
				data.interview_details.toDate.year,
				data.interview_details.toDate.month - 1,
				data.interview_details.toDate.day,
				data.interview_details.toTime.hour,
				data.interview_details.toTime.minute,
				0,
			),
			data.interview_details.timeZone,
		);

		const interview = {
			type: data.interview_details.interviewTimeType,
			interviewers: data.interview_details.interviewers,
			slots: getInterviewPayloadSlots(data.interview_details),
			ends_at: endsAt,
		};
		const body = {
			applications: data.applications,
			interview_details: interview,
		};
		const params = {
			job_post: this.jobId,
			stage: this.activeStage._id,
		};
		this.talentAcquisitionService.bulkMoveCandidateToInterview(body, params).subscribe(_ => {
			this.reset();
		});
	}
}
