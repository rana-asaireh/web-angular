import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ADMIN_ROLES, APPLICATION_STAGES, FIXED_ROLES, INPUT_BUILDER_TYPES } from '@shared/constants';
import { JobQuestionsFilterResult } from '@shared/models/job-questions.model';
import { Stage } from '@shared/models/stages.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-applicants-top-bar',
	templateUrl: './applicants-top-bar.component.html',
	styleUrls: ['./applicants-top-bar.component.scss'],
})
export class ApplicantsTopBarComponent implements OnInit, OnChanges {
	constructor(
		public modalService: NgbModal,
		private translate: TranslateService,
		private currentUserService: CurrentUserService,
	) {}

	@Input() jobId = '';
	@Input() stagesList: Stage[] = [];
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
	@Input() selectedApplicantsIdsLength = 0;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() jobQuestionnaireId: string | undefined;
	@Input() isLoading = false;
	@Output() bulkFeedbackSubmitted = new EventEmitter<any>();
	@Output() cvUploaded = new EventEmitter<any>();
	@Output() sortApplicantsClicked = new EventEmitter<any>();
	@Output() questionnaireFilterSubmitted = new EventEmitter<any>();
	@ViewChild('uploadCvModal') uploadCvModal: any;
	@ViewChild('bulkFeedbackModal') bulkFeedbackModal: any;
	@ViewChild('jobQuestionnaireFilterModal') jobQuestionnaireFilterModal: any;
	@ViewChild('bulkInterviewDetailsModal') bulkInterviewDetailsModal: any;
	filters: string[] = [];
	questionnaireName = '';
	interviewStage = false;
	// TODO:: here this should be refactored to depend on stages actions
	applicationStages = APPLICATION_STAGES;
	canAccessSuggestedCandidates = false;
	canUploadCV = false;
	canBulkFeedback = false;
	canAccessApplicantAnalysis = false;
	sortApplicantsByList: DynamicInput = {
		key: 'sort_applicants_by',
		label: '',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		placeholder: 'talent_acquisition.sort_applicants_by',
		options: [
			{ _id: 'rank:desc', option: this.translate.instant('talent_acquisition.rank') },
			{ _id: 'matching_score:desc', option: this.translate.instant('talent_acquisition.matching_score') },
			{
				_id: 'years_of_experience:desc',
				option: this.translate.instant('talent_acquisition.years_of_experience'),
			},
			{
				_id: 'expected_monthly_salary:desc',
				option: this.translate.instant('talent_acquisition.expected_monthly_salary'),
			},
			{ _id: 'application_date:desc', option: this.translate.instant('talent_acquisition.application_date') },
		],
		config: {
			hideTopLabel: true,
			classes: 'w-100',
		},
	};

	ngOnInit(): void {
		this.initRoles();
	}

	sortApplicantsBy($event: any): void {
		this.sortApplicantsClicked.emit({ rank: $event.event.id });
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.activeStage?.currentValue) {
			this.interviewStage = !!this.activeStage?.actions?.filter(
				action => action.name === APPLICATION_STAGES.INTERVIEW,
			)?.length;
		}
	}

	showModal(modalRef: any, size: string = 'lg'): void {
		this.modalService.open(modalRef, { centered: true, size }).result.then(
			() => {},
			() => {},
		);
	}

	closeModal(): void {
		this.isLoading = false;
		this.modalService.dismissAll();
	}
	initRoles(): void {
		this.canAccessSuggestedCandidates =
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) || this.currentUserService.isSuperAdmin();

		this.canUploadCV =
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) || this.currentUserService.isSuperAdmin();

		this.canBulkFeedback =
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_SKIP_BULK_FEEDBACK_STAGE);

		this.canAccessApplicantAnalysis =
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) || this.currentUserService.isSuperAdmin();
	}
	questionnaireFilterSubmit(questionnaireFilter: JobQuestionsFilterResult): void {
		this.filters = questionnaireFilter.filters.map(
			filter => `${this.translate.instant(filter?.label || '')} : ${filter.answer.join(', ')}`,
		);
		this.questionnaireName = questionnaireFilter?.name || '';

		this.questionnaireFilterSubmitted.emit(this.formatData(questionnaireFilter));
	}
	// this used to customize the data which will be sent through request query.
	// remove not needed params.
	formatData(data: JobQuestionsFilterResult): JobQuestionsFilterResult {
		delete data.name;
		data.filters = data.filters.map(filter => {
			return { label: filter.label, answer: filter.answer };
		});
		return data;
	}

	canViewSuggestedCandidates(): boolean {
		return (
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.approver.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_SUGGESTED_CANDIDATES)
		);
	}

	canUploadCv(): boolean {
		return (
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.approver.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_UPLOAD_CV)
		);
	}

	canViewAnalytics(): boolean {
		return (
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.approver.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_ANALYTICS)
		);
	}
}
