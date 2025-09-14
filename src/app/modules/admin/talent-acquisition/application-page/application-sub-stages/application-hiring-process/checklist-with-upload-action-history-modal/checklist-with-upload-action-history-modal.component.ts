import { Component, Input, OnInit } from '@angular/core';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ChecklistActionService } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-action.service';
import { Applicant } from '@shared/models/applicant';
import { ActionCategory, Stage } from '@shared/models/stages.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-checklist-with-upload-action-history-modal',
	templateUrl: './checklist-with-upload-action-history-modal.component.html',
	styleUrls: ['./checklist-with-upload-action-history-modal.component.scss'],
})
export class ChecklistWithUploadActionHistoryModalComponent implements OnInit {
	@Input() application!: Applicant;
	@Input() currentStage!: Stage;
	@Input() jobPost!: JobPostGETModel;
	@Input() editableMode = false;
	@Input() withFilteration = false;
	loaded = false;
	checklistValues!: { [key: string]: ChecklistResponse[] };
	stagesBeforeCurrentWithChecklist?: Stage[];
	categories: ActionCategory[] = [];
	currentLanguage = '';
	modalSchema: ModalWrapper = {
		isSubmitButtonShown: false,
		title: 'talent_acquisition.onboarding_form_history',
	};

	constructor(
		public activeModal: NgbActiveModal,
		private checklistActionService: ChecklistActionService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.loadChecklistValues();
	}
	loadChecklistValues(): void {
		this.checklistActionService.getAllChecklistValuesCompleted(this.application._id).subscribe(
			(response: ChecklistResponse[]) => {
				// Group by category Id to be able to direct access
				this.checklistValues = response.reduce((results, item) => {
					(results[item.category._id] = results[item.category._id] || []).push(item);
					return results;
				}, {});
			},
			() => {},
			() => {
				const indexCurrentStage = this.application.job_post.stages_clone.findIndex(
					stage => stage._id === this.currentStage._id,
				);
				this.stagesBeforeCurrentWithChecklist = this.application.job_post.stages_clone.filter(
					(stage, index) =>
						index < indexCurrentStage && stage.actions?.[0]?.name === STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD,
				);
				this.loaded = true;
			},
		);
	}
}
