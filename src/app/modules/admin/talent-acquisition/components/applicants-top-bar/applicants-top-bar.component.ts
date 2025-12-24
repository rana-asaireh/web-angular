import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { JobQuestionsFilterResult, JobQuestionsGroup } from '@shared/models/job-questions.model';
import { Stage } from '@shared/models/stages.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FormGroup } from '@angular/forms';
import { SortingCriteriaModel } from '@shared/models/sorting-criteria.model';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { DEFAULT_LIST_LIMIT, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { APPLICATION_STAGES } from '@shared/constants/stages';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { CompanyService } from '@v2/company/_lib/services/company.service';
import { JobPost } from '@shared/models/job-post-item.model';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { Params } from '@angular/router';

@Component({
	selector: 'hyr-applicants-top-bar',
	templateUrl: './applicants-top-bar.component.html',
	styleUrls: ['./applicants-top-bar.component.scss'],
})
export class ApplicantsTopBarComponent implements OnInit, OnChanges {
	@Input() isAllPagesSelected = false;
	@Input() applicationsLimits = DEFAULT_LIST_LIMIT;
	@Input() selectedApplicantsIds: string[] = [];
	@Input() jobId = '';
	@Input() jobDetails?: JobPost;
	@Input() stagesList: Stage[] = [];
	@Input() hasAtleastOneApplicantSelected = false;
	@Input() activeStage: Stage = {
		_id: '',
		name: '',
		order: 0,
		total_job_applications: 0,
		actions: [],
		fixed_name: '',
		fixed: false,
		skippable: false,
		deletable: false,
		applications_count: 0,
		deleted: false,
		final_stage: false,
		count: 0,
	};
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() isPopulatingCv = false;
	@Input() selectedApplicantsIdsLength = 0;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() jobQuestionnaires: JobQuestionsGroup[] | undefined;
	@Input() scoringCriteriaClone!: SortingCriteriaModel[];
	@Input() isLoading = false;
	@Input() buttonsToShow: 'besideBackButton' | 'topBarButtons' | 'besideSearchAndFilter' | '' = '';
	@Input() questionnairesFilters?: JobQuestionsFilterResult[];
	@Output() bulkFeedbackSubmitted = new EventEmitter<any>();
	@Output() shareWithClientSubmitted = new EventEmitter();
	@Output() uploadCandidateCvActionClicked = new EventEmitter();
	@Output() sortApplicantsClicked = new EventEmitter<any>();
	@Output() questionnaireFilterSubmitted = new EventEmitter<any>();
	@Output() actionPerformed = new EventEmitter<any>();
	@ViewChild('bulkFeedbackModal') bulkFeedbackModal: any;
	@ViewChild('jobQuestionnaireFilterModal') jobQuestionnaireFilterModal: any;
	@ViewChild('bulkInterviewDetailsModal') bulkInterviewDetailsModal: any;
	@ViewChild('sortingCriteriaModal') sortingCriteriaModal: any;
	canViewUploadedByAgency = false;
	interviewStage = false;
	sortType = 'desc';
	sortBy = '';
	// TODO:: here this should be refactored to depend on stages actions
	canAccessSuggestedCandidates = false;
	canUploadCV = false;
	canBulkFeedback = false;
	canAccessApplicantAnalysis = false;
	canUpdateScoringCriteria = false;
	canShowBulkFeedBack = false;
	canShareWithClient = false;
	canShowEligibleCandidates = false;
	isShareWithClientEnabled = false;
	sortApplicantsByList: DynamicInput = {
		key: 'sort_applicants_by',
		label: '',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		placeholder: 'talent_acquisition.sort_applicants_by',
		options: [],
		config: {
			hideTopLabel: true,
		},
	};
	sortTypeInput: DynamicInput = {
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		key: 'sort_type',
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			values: [
				{ value: 'asc', label: this.translate.instant('others.asc'), icon: 'ri-arrow-up-line' },
				{ value: 'desc', label: this.translate.instant('others.desc'), icon: 'ri-arrow-down-line' },
			],
			classes: 'h-md',
		},
		validations: { exists: true },
	};
	isSuperAdmin = false;
	isSiteEmployer = false;
	canBulkCvDownload = false;

	constructor(
		public modalService: NgbModal,
		private translate: TranslateService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
		private filtersV2Service: FiltersV2Service,
		private router: Router,
		public companyService: CompanyService,
		public talentAcquisitionService: TalentAcquisitionService,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.canBulkCvDownload = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_BULK_CV_DOWNLOAD);
		this.initRoles();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.splitAndSortApplicantsParams(params);
			this.initCriteriasFormList();
		});
	}
	splitAndSortApplicantsParams(params: ParamMap): void {
		const sort_params = (params.get('sort') || '').split(':');
		this.sortBy = sort_params[0] ? sort_params[0] : '';

		if (this.sortBy) {
			this.sortApplicantsByList.answer = [this.sortBy];
			this.formGroup.patchValue({ sort_applicants_by: this.sortBy });
			this.sortType = sort_params[1] ? sort_params[1] : this.sortType;
			this.sortTypeInput.answer = [this.sortType];
			this.formGroup.patchValue({ sort_type: this.sortType });
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.activeStage?.currentValue) {
			this.interviewStage = !!this.activeStage?.actions?.filter(
				action => action.name === APPLICATION_STAGES.INTERVIEW,
			)?.length;
			this.initRoles();
			this.canShowBulkFeedBack = !!(
				this.activeStage?._id &&
				this.canBulkFeedback &&
				(!this.activeStage?.final_stage || this.websiteSettings.allow_move_to_previous_stage)
			);
		}

		if (changes?.websiteSettings?.currentValue) {
			this.assignValuesFromWebsiteSettings();
		}

		if (changes?.hasAtleastOneApplicantSelected?.currentValue !== undefined) {
			this.updateCanShowShareWithClientCondition();
		}
	}

	updateCanShowShareWithClientCondition(): void {
		this.canShareWithClient =
			this.hasAtleastOneApplicantSelected &&
			this.isShareWithClientEnabled &&
			this.isUserAllowedToShareWithClients();
	}

	assignValuesFromWebsiteSettings(): void {
		const { apply_new_agency_work_flow, enable_share_with_client } = this.websiteSettings;
		this.canViewUploadedByAgency =
			(this.currentUserService.isSuperAdmin() ||
				this.currentUserService.isSiteEmployer() ||
				this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key)) &&
			apply_new_agency_work_flow;
		this.isShareWithClientEnabled = enable_share_with_client;
	}
	initCriteriasFormList(): void {
		const options = [
			{ _id: 'rank', option: this.translate.instant('talent_acquisition.rank') },
			...(this.websiteSettings.matching_score_enabled
				? [
						{
							_id: 'matching_score',
							option: this.translate.instant('talent_acquisition.matching_score'),
						},
				  ]
				: []),
			{
				_id: 'years_of_experience',
				option: this.translate.instant('talent_acquisition.years_of_experience'),
			},
			{
				_id: 'expected_monthly_salary',
				option: this.translate.instant('talent_acquisition.expected_monthly_salary'),
			},
			{ _id: 'application_date', option: this.translate.instant('talent_acquisition.application_date') },
			{ _id: 'special_criteria', option: this.translate.instant('talent_acquisition.special_criteria') },
		];
		this.sortApplicantsByList = {
			...this.sortApplicantsByList,
			options,
		};
	}

	updateScoringCriteria(): void {
		this.showModal(this.sortingCriteriaModal, 'xl');
	}

	showModal(modalRef: any, size: string = 'lg'): void {
		this.modalService.open(modalRef, { centered: true, size, backdrop: 'static' }).result.then(
			() => {},
			() => {},
		);
	}

	uploadCandidateCvClicked(): void {
		this.uploadCandidateCvActionClicked.emit();
	}

	closeModal(isWithCallActionPerformed: boolean = true): void {
		this.isLoading = false;
		if (isWithCallActionPerformed) {
			this.actionPerformed.emit();
		}
		this.modalService.dismissAll();
	}

	openShareWithClientModal(): void {
		this.companyService.openShareWithClientModal({ jobPostId: this.jobId }).result.then(data => {
			this.shareWithClientSubmitted.emit(data);
		});
	}

	initRoles(): void {
		this.isSuperAdmin = this.currentUserService.isSuperAdmin();
		this.isSiteEmployer = this.currentUserService.isSiteEmployer();

		const isRecruiter = this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key);

		this.canAccessSuggestedCandidates = isRecruiter || this.isSuperAdmin || this.isSiteEmployer;

		this.canUploadCV = isRecruiter || this.isSuperAdmin || this.isSiteEmployer;

		this.canBulkFeedback =
			isRecruiter ||
			this.isSuperAdmin ||
			this.isSiteEmployer ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_SKIP_BULK_FEEDBACK_STAGE);

		this.canAccessApplicantAnalysis = isRecruiter || this.isSuperAdmin || this.isSiteEmployer;
		this.canUpdateScoringCriteria = this.currentUserService.hasPermission(ADMIN_ROLES.SCORING_CRITERIA);
		this.canShowEligibleCandidates =
			isRecruiter || this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_ELIGIBLE_CANDIDATES);
	}

	questionnaireFilterSubmit(questionnairesFilter: JobQuestionsFilterResult[]): void {
		this.questionnairesFilters = questionnairesFilter;
		this.questionnaireFilterSubmitted.emit(questionnairesFilter);
	}

	isUserAllowedToShareWithClients(): boolean {
		return (
			this.isSuperAdmin ||
			this.isSiteEmployer ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.approver.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key)
		);
	}

	canViewSuggestedCandidates(): boolean {
		return (
			this.isSuperAdmin ||
			this.isSiteEmployer ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.approver.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_SUGGESTED_CANDIDATES)
		);
	}

	canUploadCv(): boolean {
		return (
			this.isSuperAdmin ||
			this.isSiteEmployer ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.approver.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_UPLOAD_CV)
		);
	}

	canViewAnalytics(): boolean {
		return (
			this.isSuperAdmin ||
			this.isSiteEmployer ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.approver.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_ANALYTICS)
		);
	}

	sortApplicantsBy($event: any): void {
		this.sortBy = $event.event.id;
		if (this.sortBy) {
			this.filtersV2Service.submitSearch({ key: 'sort', value: `${this.sortBy}:${this.sortType}` });
			this.sortApplicantsClicked.emit({ rank: this.sortBy, sortType: this.sortType });
		} else {
			this.router.navigate([], { queryParams: {} });
		}
	}

	sortTypeChanged($event: any): void {
		this.sortType = $event.event.value;
		if (this.sortBy) {
			this.sortApplicantsClicked.emit({ rank: this.sortBy, sortType: this.sortType });
			this.filtersV2Service.submitSearch({ key: 'sort', value: `${this.sortBy}:${this.sortType}` });
		}
	}
	get isSuccessfulStage(): boolean {
		return (
			this.hasAtleastOneApplicantSelected &&
			this.activeStage?.name === APPLICATION_STAGES.SUCCESSFUL &&
			this.canBulkCvDownload
		);
	}

	generateSearchQuery(): Params {
		const { pagination } = this.paginationService;
		const { _id: stageId, name: stageName } = this.activeStage || {};

		const searchQuery: Params = {
			page: pagination.page || 1,
			limit: this.applicationsLimits,
			job_post: this.jobId,
			...this.route.snapshot.queryParams,
			...(stageId ? { stages: stageId, stage_action: stageName } : {}),
		};

		return searchQuery;
	}

	submitBulkCvDownload(): void {
		const payload = {
			current_application_stage: this.activeStage?._id,
			job_post: this.jobId,
			selected_applications: this.selectedApplicantsIds || [],
			all_applications: this.isAllPagesSelected,
			search_query: this.generateSearchQuery(),
		};
		this.talentAcquisitionService.downloadBulkCvs({ payload });
	}

	applicantToggled({ applicantData }: { applicantData: string }): void {
		if (this.isAllPagesSelected) {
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
		return !!(this.selectedApplicantsIds.length || this.isAllPagesSelected);
	}
}
