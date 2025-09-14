import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Router } from '@angular/router';
import { Stage } from '@shared/models/stages.model';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { APPLICANT_ACTIONS_KEYS } from '@shared/constants/roles';
import { Applicant } from '@shared/models/applicant';
import { BREAKING_SPACE } from '@shared/constants/unicodes';
import { ChecklistWithUploadModalComponent } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-modal/checklist-with-upload-action-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ChecklistWithUploadActionHistoryModalComponent } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-history-modal/checklist-with-upload-action-history-modal.component';

@Component({
	selector: 'hyr-application-card',
	templateUrl: './application-card.component.html',
	styleUrls: ['./application-card.component.scss'],
})
export class ApplicationCardComponent implements OnInit {
	@Input() applicantData!: Applicant;
	@Input() isCompletedSharedApplicant = false;
	@Input() numberOfSkillsToShow = 5;
	@Output() actionPerformed = new EventEmitter();
	STAGE_ACTIONS = STAGE_ACTIONS;
	websiteSettings!: WebsiteSettings;
	currentLanguage = '';
	actions = [
		JOB_POST_GENERAL.SHOW_PROFILE,
		JOB_POST_GENERAL.SHOW_JOB_DETAILS,
		APPLICANT_ACTIONS_KEYS.SHOW_EVALUATION_FORMS,
		APPLICANT_ACTIONS_KEYS.VIEW_DOCUMENTS,
		APPLICANT_ACTIONS_KEYS.TEAM_FEEDS,
		APPLICANT_ACTIONS_KEYS.MOVE_SHARED_APPLICANT_TO_NEXT_STAGE,
	];
	BREAKING_SPACE = BREAKING_SPACE;
	currentStage?: Stage;
	isChecklistWithUploadAction = false;

	constructor(
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private router: Router,
		private modalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.initializeData();
		this.currentStage = this.getCurrentStage({ applicantData: this.applicantData });
		this.isChecklistWithUploadAction =
			this.currentStage?.actions?.[0]?.name === STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD;
		this.filterActionsIfCompletedSharedApplicant();
	}
	private filterActionsIfCompletedSharedApplicant(): void {
		if (this.isCompletedSharedApplicant) {
			this.actions = this.actions.filter(
				action => action !== APPLICANT_ACTIONS_KEYS.MOVE_SHARED_APPLICANT_TO_NEXT_STAGE,
			);
		}
	}

	private initializeData() {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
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
		const modalComponent = this.isCompletedSharedApplicant
			? ChecklistWithUploadActionHistoryModalComponent
			: ChecklistWithUploadModalComponent;
		const modal = this.modalService.open(modalComponent, {
			size: 'xl',
		});
		modal.componentInstance.editableMode = !this.isCompletedSharedApplicant;
		modal.componentInstance.currentStage = currentStage;
		modal.componentInstance.application = applicantData;
		modal.componentInstance.withFilteration = true;
		modal.componentInstance.jobPost = applicantData.job_post;
		if (!this.isCompletedSharedApplicant) {
			modal.componentInstance.actionPerformed.subscribe(() => {
				this.actionPerformed.emit();
			});
		}

		modal.result.then(
			_ => {},
			() => {},
		);
	}
}
