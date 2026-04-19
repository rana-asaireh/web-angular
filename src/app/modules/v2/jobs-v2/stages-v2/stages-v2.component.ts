import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Applicant, Applicants, BULK_SHORTLIST_PAGES_TYPE, SelectionAction } from '@shared/models/applicant';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Admin } from '@shared/models/admin.model';
import { Stage } from '@shared/models/stages.model';
import { JobCloseOptions, JobPost } from '@shared/models/job-post-item.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobQuestionsFilterResult } from '@shared/models/job-questions.model';
import { InterviewActionComponent } from 'src/app/modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/interview-action-form/interview-action-form.component';
import { getInterviewPayloadSlots } from '@shared/utilities/interview-utils';
import { dateToTimeZoneUTC } from '@shared/utilities/dates';
import { ElasticResponse } from '@shared/models/elastic.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ADMIN_ROLES, APPLICANT_ACTIONS_KEYS, FIXED_ROLES } from '@shared/constants/roles';
import { BULK_FEEDBACK_SELECTION_CRITERIA, JOB_POST_GENERAL } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES, DEFAULT_LIST_LIMIT } from '@shared/constants/inputs';
import { APPLICATION_STAGES, BULK_ACTIONS, STAGE_ACTIONS, STAGE_ORDER } from '@shared/constants/stages';
import { LANGUAGE } from '@shared/constants/website-settings';
import { InterviewService } from 'src/app/modules/admin/talent-acquisition/services/interview.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { PermissionsService } from 'src/app/modules/admin/talent-acquisition/services/permissions.service';
import { jobsStagesSchema } from '@v2/search/schemas/jobs-stages-schema';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { isNotNullable } from '@shared/utilities/object';
import { BulkFeedbackService } from '@shared/services/bullk-feedback/bulk-feedback.service';
import { SocketEventsService } from '@shared/services/socket-events/socket-events.service';
import { SOCKET_CHANNELS } from '@shared/constants/socket';
import { Subscription } from 'rxjs';
import { CandidateData } from '@shared/models/agency.model';
import { User } from '@shared/models/user.model';
import { JobsV2Service } from '../jobs-v2.service';
import { CanComponentDeactivate } from '@shared/guards/can-deactivate-guard.guard';
import { BrowsingService } from '@shared/services/browsing.service';
import { OrgStructure } from '@shared/models/org-structure';
import { CompanyService } from '@v2/company/_lib/services/company.service';
import { InterviewActionFormDetails } from '@shared/models/interview.model';
import { BulkFeedbackEvent } from '@shared/models/job-post-item.model';
import { JobPostListService } from '@modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { FiltersSchema } from '@shared/models/filters-schema.model';
@Component({
	selector: 'hyr-stages-v2',
	templateUrl: './stages-v2.component.html',
	styleUrls: ['./stages-v2.component.scss'],
})
export class StagesV2Component implements OnInit, OnDestroy, CanComponentDeactivate {
	stagesList: Stage[] = [];
	actions: string[] = [
		APPLICANT_ACTIONS_KEYS.ADD_TAG,
		APPLICANT_ACTIONS_KEYS.ADD_TO_FOLDER,
		APPLICANT_ACTIONS_KEYS.APPLY_APPLICANT,
		APPLICANT_ACTIONS_KEYS.EDIT_INTERNAL_DATABASE_FIELDS,
		APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_BLACKLIST,
		APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_NEXT_STAGE,
		APPLICANT_ACTIONS_KEYS.PICTURE_AS_PDF,
		APPLICANT_ACTIONS_KEYS.PROFILE_VIDEO,
		APPLICANT_ACTIONS_KEYS.RANK_APPLICATION,
		APPLICANT_ACTIONS_KEYS.RATE_APPLICANT,
		APPLICANT_ACTIONS_KEYS.REJECT_APPLICANT,
		APPLICANT_ACTIONS_KEYS.REMOVE_CANDIDATE_FROM_BLACKLIST,
		APPLICANT_ACTIONS_KEYS.REMOVE_FROM_FOLDER,
		APPLICANT_ACTIONS_KEYS.SHARE_WITH_AGENCY,
		APPLICANT_ACTIONS_KEYS.SHOW_APPLICANT_CV,
		APPLICANT_ACTIONS_KEYS.SHOW_APPLICANT_HISTORY,
		APPLICANT_ACTIONS_KEYS.SHOW_EVALUATION_FORMS,
		APPLICANT_ACTIONS_KEYS.SHOW_JOB_DETAILS,
		APPLICANT_ACTIONS_KEYS.SHOW_PROFILE,
		APPLICANT_ACTIONS_KEYS.VIEW_DOCUMENTS,
		APPLICANT_ACTIONS_KEYS.VIEW_INTERNAL_DATABASE_FIELDS,
		APPLICANT_ACTIONS_KEYS.VIEW_SORTING_CRITIRIAS,
		APPLICANT_ACTIONS_KEYS.PUT_ON_HOLD,
		APPLICANT_ACTIONS_KEYS.RELEASE_HOLD,
	];
	applicantsList!: Applicants;
	jobId = '';
	jobDetails!: JobPost;
	jobRecruiters: Admin[] = [];
	formGroup: FormGroup = new FormGroup({});
	canApplyCandidateToJob = false;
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
		key: JOB_POST_GENERAL.SORT_APPLICATION_BY,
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
			dropdownPosition: 'top',
		},
	};
	activeStage: Stage = this.defaultStage;
	selectedApplicantsIds: string[] = [];
	selectedApplicantsIdsForBulkInterview: string[] = [];
	searchQuery: {
		page?: number;
		job_post?: string;
		stages?: string;
		questionnaires_filters?: string;
		limit?: number;
		page_load?: boolean;
		stage_action?: string;
	} = {};
	websiteSettings!: WebsiteSettings;
	questionnairesFilters: JobQuestionsFilterResult[] | undefined;
	leftSideFilterFormValue: any = {};
	urlParams: any = {};
	isLoading = false;
	selectedAll = false;
	interviewStage = false;
	selectionBarInfo: { stage_id?: string; job_post?: string } = {};
	searchData!: ElasticResponse;
	selectedStageInUrl = '';
	applicationsLimits = DEFAULT_LIST_LIMIT;
	stageUpdated = false;
	jobsStagesSchema: FiltersSchema[] = [];
	withDynamicFilter = true;
	isSearchInputVisible = true;
	lang!: string;
	APPLICANT_ACTIONS_KEYS = APPLICANT_ACTIONS_KEYS;
	searchInputValue = '';
	subscriptions = new Subscription();
	canShowQuestionnairesFilters = false;
	canShowFillFormTypeSelection = false;
	isPopulatingCv = false;
	isBulkFeedbackSubmitting = false;
	jobTitle = '';
	jobOrgStructure?: OrgStructure;
	hasAtleastOneApplicantSelected = false;
	selectionActions: SelectionAction[] = [];
	actionModalRef?: NgbModalRef;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		public route: ActivatedRoute,
		private websiteSettingsService: WebsiteSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
		public modalService: NgbModal,
		private permissionsService: PermissionsService,
		private currentUserService: CurrentUserService,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private interviewService: InterviewService,
		private bulkFeedbackService: BulkFeedbackService,
		private jobsV2Service: JobsV2Service,
		private browsingService: BrowsingService,
		private companyService: CompanyService,
		private socketEventsService: SocketEventsService,
		private jobPostListService: JobPostListService,
	) {}

	ngOnInit(): void {
		scrollTo();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.selectedApplicantsIds = [];
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get('term') || '';
			const newSelectedStageInUrl = (params.get('selected-stage') as string) || '';
			this.activeStage = this.stagesList.find(stage => stage._id === newSelectedStageInUrl) || this.defaultStage;
			this.selectedStageInUrl = newSelectedStageInUrl;
			if (params.has('questionnaireFilters')) {
				this.questionnairesFilterSubmitted(JSON.parse(params.get('questionnaireFilters') as string));
			}
			this.route.paramMap.subscribe((param: ParamMap) => {
				this.jobId = param.get('jobId') as string;
				if (this.jobId) {
					this.getJobDetails(this.jobId);
				}
			});
		});
		this.initializeUpdateJobDetailsListener();
		this.subscribeToBannedCandidateEvent();
		this.lang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.canApplyCandidateToJob = this.websiteSettings.can_apply_candidate_to_job;
		this.selectionActions = [this.generateBulkCandidateInvitationButton()];
		this.initFiltersSchema();
	}

	initFiltersSchema(): void {
		const schema = [...jobsStagesSchema];
		const interviewScoreFilter = schema.find(filter => filter.key === 'interview_score');
		if (interviewScoreFilter?.filter_inputs?.[0]?.config) {
			interviewScoreFilter.filter_inputs[0].config.max = this.websiteSettings.evaluation_form_score;
		}
		this.jobsStagesSchema = schema;
	}

	generateBulkCandidateInvitationButton(): SelectionAction {
		return {
			key: BULK_ACTIONS.JOB_INVITE_CANDIDATES,
			label: this.canApplyCandidateToJob
				? 'talent_acquisition.bulk_shortlist'
				: 'talent_acquisition.send_invite_to_selected',
			roles: [FIXED_ROLES.recruiter.key],
			permissions: [ADMIN_ROLES.JOB_APPLICATION_APPLY_APPLICANT],
		};
	}

	setIsPopulatingCvValue({ value }: { value: boolean }): void {
		this.isPopulatingCv = value;
	}

	setCanShowFillFormTypeSelectionValue({ value }: { value: boolean }): void {
		this.canShowFillFormTypeSelection = value;
	}

	handleUploadingCandidateCv(): void {
		if (this.websiteSettings.automatic_parsing_cv_enabled) {
			this.setCanShowFillFormTypeSelectionValue({ value: true });
		} else {
			this.openUploadingCandidateCvModal({});
		}
	}

	openUploadingCandidateCvModal({ jobseekerParsedData }: { jobseekerParsedData?: User }): void {
		const modalReference = this.jobsV2Service.openUploadingCandidateCvModal({
			websiteSettings: this.websiteSettings,
			isLoading: this.isLoading,
			jobseekerParsedData,
		});
		modalReference.componentInstance.formSubmitted.subscribe((candidateData: CandidateData) => {
			this.cvUploaded({ candidateData, uploadCvModalReference: modalReference, jobseekerParsedData });
		});
	}

	prepareJobDisplayData(): void {
		const { basic_details, translations } = this.jobDetails;
		const { title, org_structure } = basic_details || {};
		this.jobTitle = translations?.[this.lang]?.title || title;
		this.jobOrgStructure = org_structure;
	}

	getJobDetails(jobId: string): void {
		this.talentAcquisitionService
			.getJobPostById({ id: jobId, agencyId: this.route.snapshot.queryParams?.agency })
			.subscribe(data => {
				this.jobDetails = data;
				this.prepareJobDisplayData();
				this.setupStagesList(data.stages_clone);
				this.getApplicantsList(
					this.jobId,
					this.activeStage,
					this.paginationService.pagination.page,
					this.urlParams,
				);
			});
	}

	candidateMovedToNextStage(): void {
		this.getJobDetails(this.jobId);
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

	setupStagesList(stages: any): void {
		let totalCount = 0;
		// always add new static stage at the beginning applications
		stages?.forEach((stage: any) => {
			totalCount += stage.applications_count;
		});
		const applicationsTranslate = this.translateService.instant('man_power_plan.all_applications');
		if (stages[0] && stages[0].name !== APPLICATION_STAGES.APPLICATION) {
			stages?.unshift({
				name: APPLICATION_STAGES.APPLICATION,
				applications_count: totalCount,
				fixed_name: APPLICATION_STAGES.APPLICATION,
				translations: {
					AR: {
						name: applicationsTranslate,
					},
					EN: {
						name: applicationsTranslate,
					},
				},
			});
		}

		this.stagesList = stages;
		this.activeStage = this.stagesList.find(stage => stage._id === this.selectedStageInUrl) || this.defaultStage;
		this.interviewStage =
			this.activeStage?.actions?.some(action => action.name === APPLICATION_STAGES.INTERVIEW) || false;
		this.checkAndFillInterviewStageActions();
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
		// if it's the same stage don't do anything as it's not new.
		if (this.activeStage === stage) {
			return;
		}
		this.stageUpdated = true;
		this.selectedApplicantsIds = [];
		this.selectedApplicantsIdsForBulkInterview = [];
		this.selectionActions = [this.generateBulkCandidateInvitationButton()];
		this.activeStage = stage;
		this.selectionBarInfo = { stage_id: stage._id, job_post: this.jobId };

		if (this.filtersV2Service.latestActiveFilter === 'application_status') {
			this.filtersV2Service.latestActiveFilter = '';
		}
		this.filtersV2Service.submitSearch([
			{ key: 'selected-stage', value: this.activeStage._id },
			{ key: 'application_status', value: undefined },
		]);
		this.interviewStage =
			this.activeStage?.actions?.some(action => action.name === APPLICATION_STAGES.INTERVIEW) || false;
		this.checkAndFillInterviewStageActions();
	}

	getApplicantsList(
		jobId: string,
		stage: Stage,
		page: number = 1,
		params: { lang: string } = { lang: LANGUAGE.EN },
	): void {
		this.searchQuery = {
			page: page || this.paginationService.pagination.page || 1,
			limit: this.applicationsLimits,
			job_post: jobId || '',
			...(this.questionnairesFilters?.length && {
				questionnaires_filters: JSON.stringify(this.questionnairesFilters),
			}),
			...this.route.snapshot.queryParams,
			...params,
		};
		if (stage._id) {
			this.searchQuery = {
				...this.searchQuery,
				stages: stage._id,
				...(isNotNullable(stage?.actions?.[0]?.name) &&
					[STAGE_ACTIONS.INTERVIEW, STAGE_ACTIONS.OFFER_CYCLE, STAGE_ACTIONS.PROFILE_APPROVAL].includes(
						stage?.actions?.[0]?.name || '',
					) && { stage_action: stage?.actions?.[0]?.name }),
			};
		}

		this.talentAcquisitionService
			.getApplicantsList({ ...this.searchQuery, page_load: this.stageUpdated })
			.subscribe((data: any) => {
				this.stageUpdated = false;
				this.searchData = data;
				this.applicantsList = this.filtersV2Service.formatElasticHits(data.hits);
				this.filtersV2Service.allAggregations = data?.all_aggregations;
				this.checkSelectedApplicants();
				if (this.selectedAll) {
					this.setAllSelected(true);
				}
				this.paginationService.setPagination(
					this.paginationService.pagination?.page,
					data?.hits?.total?.value,
					this.applicationsLimits,
				);
			});
	}

	checkSelectedApplicants(): void {
		if (!this.applicantsList?.docs?.length || !this.selectedApplicantsIds?.length) {
			this.selectedApplicantsIds = [];
			return;
		}

		this.selectedApplicantsIds = this.selectedApplicantsIds.filter(selectedId =>
			this.applicantsList?.docs.some(({ _id }) => selectedId === _id),
		);
	}

	numberOfApplicationsToShow($event: any): void {
		this.applicationsLimits = parseInt($event.event.id, 10);
		if (Number.isNaN(this.applicationsLimits)) {
			this.applicationsLimits = DEFAULT_LIST_LIMIT;
		}
		if (this.applicationsLimits > DEFAULT_LIST_LIMIT) {
			this.paginationService.pagination.page = 1;
		}
		this.getApplicantsList(this.jobId, this.activeStage, undefined, this.urlParams);
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
		scrollTo();
	}

	cvUploaded({
		candidateData,
		uploadCvModalReference,
		jobseekerParsedData,
	}: {
		candidateData: CandidateData;
		uploadCvModalReference: NgbModalRef;
		jobseekerParsedData?: User;
	}): void {
		if (this.jobId) {
			const candidateCvData = {
				jobseeker: candidateData,
				job_post: this.jobId,
				...(jobseekerParsedData && { ai_parsed_data: jobseekerParsedData }),
			};
			this.isLoading = true;
			this.talentAcquisitionService.uploadCandidateCV(candidateCvData).subscribe(
				() => {
					this.onUploadCandidateCVSuccess();
				},
				() => {
					this.isLoading = false;
					uploadCvModalReference.componentInstance.isLoading = false;
				},
			);
		}
	}

	onUploadCandidateCVSuccess(): void {
		this.stagesList[0].applications_count++;
		this.isLoading = false;
		this.toastService.show(this.translateService.instant('talent_acquisition.new_job_seeker_has_been_created'), {
			classname: 'bg-success text-light',
		});
		if (this.canShowFillFormTypeSelection) {
			this.setCanShowFillFormTypeSelectionValue({ value: false });
		}
		this.closeModal();
		this.getJobDetails(this.jobId);
	}

	sortApplicantsClicked($event: any): void {
		this.urlParams.sort = '';
		this.urlParams = {
			...this.urlParams,
			sort: $event.rank ? `${$event.rank}:${$event.sortType}` : null,
		};
		this.getApplicantsList(this.jobId, this.activeStage, this.paginationService.pagination.page, this.urlParams);
	}
	questionnairesFilterSubmitted(questionnairesFilters: JobQuestionsFilterResult[]): void {
		this.questionnairesFilters = questionnairesFilters;
		if (this.leftSideFilterFormValue) {
			this.leftSideFilterFormValue.isOnLoad = false;
		}
		this.canShowQuestionnairesFilters = !!questionnairesFilters?.filter(
			questionnaireFilter => questionnaireFilter?.filters?.length,
		)?.length;
		this.filtersV2Service.submitSearch({
			key: 'questionnaireFilters',
			value: this.canShowQuestionnairesFilters ? JSON.stringify(this.questionnairesFilters) : undefined,
		});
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
		this.hasAtleastOneApplicantSelected = this.checkIfThereIsSelectedApplicants();
	}

	checkIfThereIsSelectedApplicants(): boolean {
		return !!(this.selectedApplicantsIds.length || this.selectedAll);
	}

	getVacancyFulfillmentInfo(): { currentSuccessfulCount: number; totalVacancies: number } {
		return this.jobPostListService.getVacancyFulfillmentInfo({
			jobDetails: this.jobDetails,
		});
	}

	willBulkMoveFulfillAllVacancies({
		selectedStageId,
		numberOfCandidates,
	}: {
		selectedStageId: string;
		numberOfCandidates: number;
	}): boolean {
		const targetStage = this.findSuccessfulStageById({ selectedStageId });
		if (!targetStage) {
			return false;
		}

		const { currentSuccessfulCount, totalVacancies } = this.getVacancyFulfillmentInfo();
		return currentSuccessfulCount + numberOfCandidates >= totalVacancies;
	}

	findSuccessfulStageById({ selectedStageId }: { selectedStageId: string }): Stage | undefined {
		return this.stagesList.find(({ _id, order }) => _id === selectedStageId && order === STAGE_ORDER.SUCCESSFUL);
	}

	bulkFeedbackSubmitStateChanged(isSubmitting: boolean): void {
		this.isBulkFeedbackSubmitting = isSubmitting;
	}

	bulkFeedbackSubmitted({ $event }: { $event: BulkFeedbackEvent }): void {
		this.bulkFeedbackSubmitStateChanged(true);
		const setModalRefLoading = ({ isLoading }: { isLoading: boolean }) => {
			const modalRef = $event.modal_ref;
			if (modalRef) {
				modalRef.componentInstance.loading = isLoading;
			}
		};

		const params: { [key: string]: number } = {};
		if ($event.filter) {
			params[`${$event.filter}_from`] = $event.range.from;
			params[`${$event.filter}_to`] = $event.range.to;
		}

		if (
			$event.selection_criteria === BULK_FEEDBACK_SELECTION_CRITERIA.SELECTED_CANDIDATES &&
			!this.selectedAll &&
			!this.selectedApplicantsIds?.length
		) {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.please_select_applications_first'),
				{
					classname: 'bg-danger text-light',
				},
			);
			this.bulkFeedbackSubmitStateChanged(false);
			return;
		}

		const numberOfCandidatesToMoveInBulkFeedback = this.getNumberOfSelectedCandidates({ $event });

		const showCloseJobModal =
			this.willBulkMoveFulfillAllVacancies({
				selectedStageId: $event.selected_stage,
				numberOfCandidates: numberOfCandidatesToMoveInBulkFeedback,
			}) &&
			!this.jobDetails?.closed_by &&
			(this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_CLOSE) ||
				this.currentUserService.isRecruiter());
		if (showCloseJobModal) {
			this.jobsV2Service
				.openCloseJobPostModal({
					hiringManagers: this.jobDetails?.basic_details?.hiring_managers || [],
					confirmationMessage: 'talent_acquisition.close_job_confirmation_message',
					isMoveCandidateAction: true,
					shareRejectionReasonEnabled: this.websiteSettings.share_rejection_reason_enabled,
				})
				.subscribe(
					(closeJobFormValues: JobCloseOptions) => {
						this.executeBulkFeedback({
							$event,
							params,
							closeJobOnNoMoreVacancies: 'move_to_unsuccessful_stage' in closeJobFormValues,
							closeJobFormValues,
							setModalRefLoading,
						});
					},
					() => {
						this.bulkFeedbackSubmitStateChanged(false);
					},
				);
		} else {
			this.executeBulkFeedback({
				$event,
				params,
				closeJobOnNoMoreVacancies: false,
				setModalRefLoading,
			});
		}
	}

	getNumberOfSelectedCandidates({ $event }: { $event: BulkFeedbackEvent }): number {
		return $event.selection_criteria === BULK_FEEDBACK_SELECTION_CRITERIA.FILE_UPLOAD
			? $event.file_upload_selected_applicants_ids?.length || 0
			: this.selectedAll
			? this.applicantsList?.docs?.length || 0
			: this.selectedApplicantsIds?.length || 0;
	}

	executeBulkFeedback({
		$event,
		params,
		closeJobOnNoMoreVacancies,
		closeJobFormValues,
		setModalRefLoading,
	}: {
		$event: BulkFeedbackEvent;
		closeJobFormValues?: JobCloseOptions;
		params: { [key: string]: number };
		closeJobOnNoMoreVacancies: boolean;
		setModalRefLoading: (options: { isLoading: boolean }) => void;
	}): void {
		const bulkFeedbackData = {
			new_application_stage: $event.selected_stage,
			current_application_stage: this.activeStage._id,
			job_post: this.jobId,
			selection_criteria: $event.selection_criteria,
			selected_applications:
				$event.selection_criteria === BULK_FEEDBACK_SELECTION_CRITERIA.FILE_UPLOAD
					? $event.file_upload_selected_applicants_ids
					: this.selectedApplicantsIds,
			all_applications: this.selectedAll,
			search_query: this.searchQuery,
			reason: {
				rejection_reason: $event.rejection_reason,
				reason: $event.reason,
			},
			caused_by: $event.caused_by,
			notify_candidate: $event.notify_candidate,
			bulk_back_to_stage: $event.bulk_back_to_stage,
			limited_alignment: $event.limited_alignment,
			check_list_items_approvers: $event.check_list_items_approvers,
			cc_stakeholders: $event.cc_stakeholders ?? false,
			...($event?.cc_stakeholders && {
				cc_stakeholders_emails: $event.cc_stakeholders_emails ?? [],
				cc_stakeholders_roles: $event.cc_stakeholders_roles ?? [],
			}),
			close_job_on_no_more_vacancies: closeJobOnNoMoreVacancies,
			...(closeJobFormValues && { ...closeJobFormValues }),
			bcc_stakeholders: $event?.bcc_stakeholders ?? false,
			...($event?.bcc_stakeholders && {
				bcc_stakeholders_emails: $event.bcc_stakeholders_emails ?? [],
				bcc_stakeholders_roles: $event.bcc_stakeholders_roles ?? [],
			}),
			share_rejection_reason: $event.share_rejection_reason,
		};
		setModalRefLoading({ isLoading: true });
		this.talentAcquisitionService
			.submitBulkFeedback(params, bulkFeedbackData)
			.subscribe(() => {
				this.toastService.show(
					this.translateService.instant('talent_acquisition.new_candidate_s_moved_successfully'),
					{
						classname: 'bg-success text-light',
					},
				);
				this.closeModal();
				this.formGroup.patchValue({
					selectFirstPage: false,
					selectAllPagesInput: false,
				});
				this.selectedApplicantsIds = [];
			})
			.add(() => {
				setModalRefLoading({ isLoading: false });
				this.bulkFeedbackSubmitStateChanged(false);
			});
	}
	initializeUpdateJobDetailsListener(): void {
		const sub = this.bulkFeedbackService.updateJobDetailsObservable$.subscribe((jobPostId: string) => {
			if (this.jobId === jobPostId) {
				this.getJobDetails(this.jobId);
			}
		});
		this.subscriptions.add(sub);
	}

	subscribeToBannedCandidateEvent(): void {
		const sub = this.socketEventsService
			.on(SOCKET_CHANNELS.BANNED_CANDIDATE)
			.subscribe(({ jobpost_ids }: { jobpost_ids?: string[] }) => {
				if (jobpost_ids?.includes(this.jobId)) {
					this.getJobDetails(this.jobId);
				}
			});
		this.subscriptions.add(sub);
	}

	searchReset(): void {
		this.reset();
		if (!this.filtersV2Service.checkIsRouteHasQueryParams()) {
			this.getApplicantsList(this.jobId, this.activeStage, 1, this.urlParams);
		}
	}

	reset(): void {
		this.applicationsLimits = 10;
		this.selectedApplicantsIds = [];
		this.selectedAll = false;
		this.setAllSelected(false);
		this.formGroup.reset();
		this.resetQuestionnairesFilters();
		this.urlParams = {};
	}

	resetQuestionnairesFilters(): void {
		this.questionnairesFilters = [];
		this.canShowQuestionnairesFilters = false;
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

	setAllSelected(selected: boolean): void {
		this.applicantsList?.docs.forEach((application: Applicant) => {
			if (selected && !this.selectedAll) {
				if (!this.talentAcquisitionService.isOnHoldApplication({ application })) {
					this.selectedApplicantsIds.push(application._id);
				}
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
		this.hasAtleastOneApplicantSelected = this.checkIfThereIsSelectedApplicants();
	}

	shareWithClientSubmitted(event: { company_id: string; selected_fields: string[] }): void {
		this.companyService.shareWithClient({
			...event,
			selectedApplicantsIds: this.talentAcquisitionService.formatSelectedApplicantsIds({
				selectedApplicantsIds: this.selectedApplicantsIds,
			}),
			allPagesSelected: this.selectedAll,
			search_query: this.searchQuery,
		});
	}

	loadActiveInterviewAndEvaluationResults(applicationId: string, stageId: string): boolean {
		let hasActiveInterview = false;
		this.talentAcquisitionService
			.getInterviews({}, applicationId, '', stageId)
			.subscribe((activeInterview: any) => {
				hasActiveInterview = this.filtersV2Service.formatElasticHits(activeInterview).docs.length;
			});
		return hasActiveInterview;
	}

	selectionActionSubmit(event: { action: string; data: any }): void {
		const numberOfInterviewees = this.numberOfApplicationWithActiveInterview(this.selectedApplicantsIds);
		const allowedSelectedIds = this.selectedApplicantsIds.length - numberOfInterviewees;
		switch (event.action) {
			case BULK_ACTIONS.INTERVIEW:
				this.openBulkInterview(allowedSelectedIds);
				break;
			case BULK_ACTIONS.JOB_INVITE_CANDIDATES:
				this.openBulkInviteCandidates();
				break;
		}
	}

	openBulkInviteCandidates(): void {
		this.talentAcquisitionService.openBulkInviteCandidates({
			currentJobId: this.jobId,
			canApplyCandidatesToJob: this.canApplyCandidateToJob,
			selectedApplicantsIds: this.talentAcquisitionService.formatSelectedApplicantsIds({
				selectedApplicantsIds: this.selectedApplicantsIds,
			}),
			allPagesSelected: this.selectedAll,
			search_query: this.searchQuery,
			type: BULK_SHORTLIST_PAGES_TYPE.JOB_APPLICATIONS,
		});
	}

	openBulkInterview(allowedSelectedIds: number): void {
		if (!allowedSelectedIds) {
			this.toastService.show('talent_acquisition.cant_bulk_interview_msg', {
				classname: 'bg-danger text-light',
			});
			return;
		}
		this.actionModalRef = this.modalService.open(InterviewActionComponent, {
			centered: true,
			size: 'lg',
		});

		const actionModalInstance = this.actionModalRef.componentInstance;

		actionModalInstance.editMode = true;
		actionModalInstance.bulkInterview = true;
		actionModalInstance.fullWidth = true;
		actionModalInstance.selectedInterviewees = allowedSelectedIds;
		actionModalInstance.viewInterviewersCalendarClicked.subscribe((interviewers: string[]) => {
			this.interviewService.openCalenderModal({ interviewers });
		});
		actionModalInstance.submitInterviewSlots = ({
			interviewData,
		}: {
			interviewData: InterviewActionFormDetails;
		}) => {
			this.doBulkInterview({
				interview_details: interviewData,
				applications: this.selectedApplicantsIds,
			});
		};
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
		const { interview_details } = data;
		this.interviewService
			.getInterviewAccessTokenDependingOnMeetingType({ formValue: interview_details })
			.subscribe(() => {
				this.submitBulkInterview(data);
			});
	}

	submitBulkInterview(data: any): void {
		const { interview_details, applications } = data;
		const {
			toDate,
			toTime,
			timeZone,
			interviewTimeType,
			interviewers,
			approvers,
			additional_information,
		} = interview_details;

		const endsAt = dateToTimeZoneUTC(
			Date.UTC(toDate.year, toDate.month - 1, toDate.day, toTime.hour, toTime.minute, 0),
			timeZone,
		);

		const interview = {
			type: interviewTimeType,
			interviewers,
			slots: getInterviewPayloadSlots(interview_details),
			ends_at: endsAt,
			approvers,
		};
		const body = {
			applications,
			additional_information,
			interview_details: interview,
		};
		const params = {
			job_post: this.jobId,
			stage: this.activeStage._id,
		};
		this.talentAcquisitionService.bulkMoveCandidateToInterview(body, params).subscribe(
			(_: any) => {
				this.toastService.show('talent_acquisition.interview_created_successfully', {
					classname: 'bg-success text-light',
				});
				this.closeModal();
				this.reset();
			},
			() => {
				if (this.actionModalRef) {
					this.actionModalRef.componentInstance.isLoading = false;
				}
			},
		);
	}

	checkAndFillInterviewStageActions(): void {
		const interviewBulkFeedbackObject = {
			key: BULK_ACTIONS.INTERVIEW,
			label: 'talent_acquisition.bulk_interview_scheduling',
			roles: [FIXED_ROLES.recruiter.key],
		};
		if (
			this.interviewStage &&
			!this.selectionActions.some(action => action.key === interviewBulkFeedbackObject.key)
		) {
			this.selectionActions.push(interviewBulkFeedbackObject);
		}
	}

	loadData(event: { actionName: string } | undefined): void {
		[APPLICANT_ACTIONS_KEYS.REJECT_APPLICANT, APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_NEXT_STAGE].includes(
			event?.actionName || '',
		)
			? this.getJobDetails(this.jobId)
			: this.getApplicantsList(this.jobId, this.activeStage, this.paginationService.pagination.page);
	}

	async canDeactivate(): Promise<boolean> {
		return this.browsingService.checkCanDeactivate({ isCanDeactivate: !this.isPopulatingCv });
	}

	checkIfInterviewStage(): void {
		const bulkInterviewObject = {
			key: BULK_ACTIONS.INTERVIEW,
			label: 'talent_acquisition.bulk_interview_scheduling',
			roles: [FIXED_ROLES.recruiter.key],
		};
		if (this.interviewStage && !this.selectionActions.includes(bulkInterviewObject)) {
			this.selectionActions.push(bulkInterviewObject);
		}
	}

	ngOnDestroy(): void {
		this.modalService.dismissAll();
		this.subscriptions.unsubscribe();
	}

	get showSelectionBar(): boolean {
		const { _id: activeStageId = '', name = '' } = this.activeStage;
		return !!((this.selectionActions?.length || activeStageId) && name !== APPLICATION_STAGES.APPLICATION);
	}
}
