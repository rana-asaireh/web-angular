import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Applicant } from '@shared/models/applicant';
import { JobPost } from '@shared/models/job-post-item.model';
import { Stage } from '@shared/models/stages.model';
import { Tag } from '@shared/models/tag.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ADMIN_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { TagsService } from '@v2/profile-v2/services/tags.service';
import { APPLICATION_STAGES, STAGE_ACTIONS } from '@shared/constants/stages';
import { InternalDataHubFormFetcherService } from '@modules/v2/internal-data-hub/services/internal-data-hub-form-fetcher.service';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { decodeHtmlEntities } from '@shared/utilities/string';
import { ChecklistWithUploadModalComponent } from '../../application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-modal/checklist-with-upload-action-modal.component';
import { Router } from '@angular/router';
import { WeightedActionFormService } from '../../application-page/application-sub-stages/application-hiring-process/weighted-action-form/weighted-action-form.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-applicant-card',
	templateUrl: './applicant-card.component.html',
	styleUrls: ['./applicant-card.component.scss'],
})
export class ApplicantCardComponent implements OnInit, OnChanges {
	@Input() applicantData!: Applicant;
	@Input() jobDetails!: JobPost | JobPostGETModel;
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() actions: string[] = [];
	@Input() openApplicationDetails = true;
	@Input() hideTags = false;
	@Input() showJobTitle = false;
	@Input() isSelected: boolean | undefined = false;
	@Input() interviewStage = false;
	@Input() query: any;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() activeStage!: Stage;
	@Input() isCourseApplicationSide = false;
	@Output() applicantToggled = new EventEmitter();
	@Output() reloadApplication = new EventEmitter();

	primaryActionKeys = ['move_candidate_to_next_stage', 'view_documents', 'reject_applicant'];
	internalDatabaseSectionCollapsed = true;
	defaultCurrency = '';
	currentStage?: Stage;
	hasPendingInterview = false;
	selectApplicant = new Checkbox({
		key: 'selectApplicant',
		label: '',
		value: this.isSelected,
		config: {
			hideTopLabel: true,
		},
	});
	isTagSubmitButtonDisabled = false;
	currentLanguage = 'EN';
	canViewApplicantDetails = false;
	isSuperAdmin = false;
	isSiteEmployer = false;
	numberOfSkillsToShow = 3;
	APPLICATION_STAGES = APPLICATION_STAGES;
	canViewInternalDatabaseDetails = false;
	weightedFormTotalScore = '';
	isAdvancedAIMatchingEnabled = false;
	interviewAverageScore: string = '';

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private talentAcquisitionService: TalentAcquisitionService,
		public modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private tagsService: TagsService,
		public internalDataHubFormFetcherService: InternalDataHubFormFetcherService,
		private getFieldTranslation: getFieldTranslationPipe,
		private router: Router,
		private weightedActionFormService: WeightedActionFormService,
		private translateService: TranslateService,
	) {}

	get currentStageDisplayName(): string {
		return this.getFieldTranslation.transform(this.currentStage);
	}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.isSuperAdmin = this.currentUserService.isSuperAdmin();
		this.isSiteEmployer = this.currentUserService.isSiteEmployer();
		this.canViewInternalDatabaseDetails = this.currentUserService.hasPermission(
			ADMIN_ROLES.INTERNAL_DATABASE_VIEW_DETAILS,
		);
		this.formGroup.addControl('selectApplicant', this.inputsGenerator.generateFormControl(this.selectApplicant));
		this.formatTags(this.applicantData.jobseeker?.tags);
		this.setCurrentStage();
		this.canViewApplicantDetails =
			this.isSuperAdmin ||
			this.isSiteEmployer ||
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_VIEW_JOB_APPLICATION);
		if (this.applicantData.interview_slot_object?.stage === this.applicantData.current_stage.stage?._id) {
			this.hasPendingInterview = true;
		}
		this.getWebsiteSettings();
	}

	getWebsiteSettings(): void {
		const { default_currency, enable_advanced_ai_matching } = this.websiteSettings;
		const currencyAbbreviation =
			this.applicantData?.jobseeker?.preferred_currency?.abbreviation || default_currency;
		this.defaultCurrency = decodeHtmlEntities({ str: currencyAbbreviation });
		this.isAdvancedAIMatchingEnabled = enable_advanced_ai_matching;
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.applicantData) {
			this.setCurrentStage();
			this.setWeightedFormTotalScore();
			if (
				this.activeStage?.actions?.[0]?.name === STAGE_ACTIONS.INTERVIEW &&
				this.applicantData?.interview?.evaluation?.length
			) {
				this.setInterviewAverageScore();
			}
		}

		if (simpleChanges?.isSelected?.currentValue !== undefined) {
			this.selectApplicant.value = simpleChanges.isSelected.currentValue;
			this.formGroup?.controls?.selectApplicant?.setValue(simpleChanges.isSelected.currentValue);
		}
	}

	setCurrentStage(): void {
		this.currentStage = this.applicantData?.job_post?.stages_clone?.find(
			(stage: Stage) => stage?._id === this.applicantData?.current_stage.stage?._id,
		);
	}

	setWeightedFormTotalScore(): void {
		this.weightedFormTotalScore = this.applicantData?.total_score?.toString() ?? '';
	}

	setInterviewAverageScore(): void {
		const submittedEvaluations =
			this.applicantData?.interview?.evaluation?.filter(({ submitted }) => submitted) || [];
		const averageScore =
			submittedEvaluations.reduce((acc, { score }) => {
				return acc + score;
			}, 0) / (submittedEvaluations.length || 1);
		this.interviewAverageScore =
			this.translateService.instant('talent_acquisition.average_score') + ' ' + averageScore;
	}

	formatTags(tagsToFormat: Tag[]): void {
		this.applicantData.jobseeker.tags = tagsToFormat.map((tag: Tag) => {
			return {
				...tag,
				can_remove: tag.created_by_employer,
			};
		});
	}

	hasActiveInterview(): boolean {
		if (this.applicantData.interview) {
			return this.applicantData.interview_object?.stage === this.applicantData?.current_stage?.stage?._id;
		}
		return false;
	}

	generateTags($event: any): void {
		this.isTagSubmitButtonDisabled = true;
		const tags = this.tagsService.generateTags($event);
		this.submitTags(tags);
	}

	submitTags(tags: any): void {
		this.talentAcquisitionService.submitTags(this.applicantData._id, tags).subscribe(
			data => {
				this.formatTags(data);
				this.isTagSubmitButtonDisabled = false;
				this.closeModal();
			},
			() => {
				this.isTagSubmitButtonDisabled = false;
			},
		);
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	checkboxUpdated(event: any): void {
		this.applicantData.selected = event.control.value;
		this.isSelected = event.control.value;
		this.applicantToggled.emit(this.applicantData._id);
	}

	openApplication(): void {
		if (this.openApplicationDetails) {
			if (this.canViewApplicantDetails) {
				this.router.navigate(
					[
						`/admin/talent-acquisition/${
							this.isCourseApplicationSide ? 'course-application-details' : 'application-details'
						}/${this.applicantData._id}`,
					],
					{
						queryParams: this.query,
					},
				);
			}
		} else {
			const modal = this.modalService.open(ChecklistWithUploadModalComponent, {
				size: 'xl',
			});
			modal.componentInstance.currentStage = this.currentStage;
			modal.componentInstance.application = this.applicantData;
			modal.componentInstance.jobPost = this.applicantData.job_post;
			modal.result.then(
				_ => {},
				() => {},
			);
		}
	}

	openWeightedFormDetails(): void {
		this.weightedActionFormService.openWeightedActionFormDetails({
			application: this.applicantData,
		});
	}

	get isOnHoldApplication(): boolean {
		return this.talentAcquisitionService.isOnHoldApplication({ application: this.applicantData });
	}
}
