import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Router } from '@angular/router';
import { Stage } from '@shared/models/stages.model';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { ADMIN_ROLES, APPLICANT_ACTIONS_KEYS } from '@shared/constants/roles';
import { Applicant } from '@shared/models/applicant';
import { BREAKING_SPACE } from '@shared/constants/unicodes';
import { ChecklistWithUploadModalComponent } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-modal/checklist-with-upload-action-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { WeightedActionFormService } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/weighted-action-form/weighted-action-form.service';
import { SharedApplicationService } from '@shared/services/shared-application/shared-application.service';
import { AllApplicantsWeightedScoreModalComponent } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/all-applicants-weighted-score-modal/all-applicants-weighted-score-modal.component';
import { StepModel } from '@shared/models/org-structure';
import { POST_TYPES } from '@shared/constants/application';

@Component({
	selector: 'hyr-application-card',
	templateUrl: './application-card.component.html',
	styleUrls: ['./application-card.component.scss'],
})
export class ApplicationCardComponent implements OnInit {
	@Input() applicantData!: Applicant;
	@Input() isCompletedSharedApplicant = false;
	@Input() isSharedApplicant = false;
	@Input() numberOfSkillsToShow = 5;
	@Input() showOrgStructureDetails = false;
	@Output() actionPerformed = new EventEmitter();
	POST_TYPES = POST_TYPES;
	STAGE_ACTIONS = STAGE_ACTIONS;
	websiteSettings!: WebsiteSettings;
	currentLanguage = '';
	actions: string[] = [];
	BREAKING_SPACE = BREAKING_SPACE;
	weightedFormTotalScore = '';
	currentStage?: Stage;
	hasWeightedFormStage = false;
	salaryScaleUnitSteps?: StepModel[];

	constructor(
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private router: Router,
		private modalService: NgbModal,
		private talentAcquisitionService: TalentAcquisitionService,
		private weightedActionFormService: WeightedActionFormService,
		private sharedApplicationService: SharedApplicationService,
	) {}

	ngOnInit(): void {
		this.initializeData();
		this.currentStage = this.getCurrentStage({ applicantData: this.applicantData });
		this.salaryScaleUnitSteps = this.websiteSettings.display_salary_scale_in_shared_applications
			? this.talentAcquisitionService.getSalaryScaleStepperDetails({
					application: this.applicantData,
			  })
			: [];
		this.generateSharedApplicantActions();
		this.hasWeightedFormStage = this.talentAcquisitionService.hasWeightedFormStage({
			jobPost: this.applicantData.job_post,
		});
	}
	generateSharedApplicantActions(): void {
		this.actions = [
			JOB_POST_GENERAL.SHOW_PROFILE,
			JOB_POST_GENERAL.SHOW_JOB_DETAILS,
			APPLICANT_ACTIONS_KEYS.SHOW_EVALUATION_FORMS,
			APPLICANT_ACTIONS_KEYS.VIEW_DOCUMENTS,
			APPLICANT_ACTIONS_KEYS.TEAM_FEEDS,
			...(this.isOnboardingStage ? [APPLICANT_ACTIONS_KEYS.MOVE_SHARED_APPLICANT_TO_NEXT_STAGE] : []),
		];
	}

	private initializeData() {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.setWeightedFormTotalScore();
	}

	viewJobDetails({ applicantData }: { applicantData: Applicant }) {
		this.router.navigateByUrl(`admin/man-power-plan/details;jobPostId=${applicantData.job_post._id}`);
	}

	openScheduleInterviewModal({ applicantData }: { applicantData: Applicant }) {
		this.actionPerformed.emit({ applicantData });
	}

	getCurrentStage({ applicantData }: { applicantData: Applicant }): Stage | undefined {
		return applicantData?.job_post?.stages_clone?.find(
			({ _id }: Stage) => _id === applicantData?.current_stage.stage?._id,
		);
	}
	openOnboardingModal({ applicantData, currentStage }: { applicantData: Applicant; currentStage: Stage }): void {
		const modal = this.modalService.open(ChecklistWithUploadModalComponent, {
			size: 'xl',
		});
		modal.componentInstance.currentStage = currentStage;
		modal.componentInstance.application = applicantData;
		modal.componentInstance.withFilteration = true;
		modal.componentInstance.jobPost = applicantData.job_post;
		modal.componentInstance.actionPerformed.subscribe(() => {
			this.actionPerformed.emit();
		});
		modal.result.then(
			_ => {},
			() => {},
		);
	}

	openApplicantsWeightedScoreModal({ applicantData }: { applicantData: Applicant }): void {
		const modal = this.modalService.open(AllApplicantsWeightedScoreModalComponent, {
			size: 'lg',
		});
		modal.componentInstance.jobPostId = applicantData.job_post._id;
	}

	get isOnHoldApplication(): boolean {
		return !!this.talentAcquisitionService.isOnHoldApplication({ application: this.applicantData });
	}

	get canShowApplicationsScoresButton(): boolean {
		return (
			this.websiteSettings.weighted_form_enabled &&
			this.hasWeightedFormStage &&
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST_APPLICANTS_WEIGHTED_FORMS_SCORES) &&
			this.websiteSettings.enable_all_applicants_score_view &&
			this.isSharedApplicant
		);
	}

	get isOnboardingStage(): boolean {
		return this.currentStage?.actions?.[0]?.name === STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD;
	}

	setWeightedFormTotalScore(): void {
		this.weightedFormTotalScore = this.applicantData?.total_score?.toString() ?? '';
	}

	openWeightedFormDetails(): void {
		this.weightedActionFormService.openWeightedActionFormDetails({
			application: this.applicantData,
		});
	}

	openOnboardingHistoryModal({ applicant, currentStage }: { applicant: Applicant; currentStage: Stage }): void {
		this.sharedApplicationService.openOnboardingModal({
			applicant,
			isCompletedSharedApplicant: this.isCompletedSharedApplicant,
			currentStage,
		});
	}
}
