import { Component, Input, OnInit } from '@angular/core';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ChecklistActionService } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-action.service';
import { Applicant } from '@shared/models/applicant';
import { ActionCategory, Stage } from '@shared/models/stages.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ChecklistWithUploadActionModalService } from './checklist-with-upload-action-modal.service';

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
	@Input() status = '';
	@Input() withFilteration = false;
	isLoading = false;
	checklistValues!: { [key: string]: ChecklistResponse[] };
	stagesBeforeCurrentStageWithChecklist?: Stage[];
	hasVisibleChecklists = false;
	categories: ActionCategory[] = [];
	modalSchema: ModalWrapper = {
		isSubmitButtonShown: false,
		title: 'talent_acquisition.onboarding_form_history',
	};

	constructor(
		public activeModal: NgbActiveModal,
		private checklistActionService: ChecklistActionService,
		private checklistWithUploadActionModalService: ChecklistWithUploadActionModalService,
	) {}

	ngOnInit(): void {
		this.loadChecklistValues();
	}
	loadChecklistValues(): void {
		this.isLoading = true;
		this.checklistActionService
			.getAllChecklistValuesCompleted({ applicationId: this.application._id, status: this.status })
			.subscribe(
				(response: ChecklistResponse[]) => {
					this.checklistValues = response.reduce((results, item) => {
						(results[item.category._id] = results[item.category._id] || []).push(item);
						return results;
					}, {});
				},
				() => {},
				() => {
					this.setStagesBeforeCurrentStageWithChecklist();
					this.isLoading = false;
				},
			);
	}
	private setStagesBeforeCurrentStageWithChecklist(): void {
		const stagesClone = this.application.job_post.stages_clone;
		const indexCurrentStage = stagesClone.findIndex(stage => stage._id === this.currentStage._id);
		this.stagesBeforeCurrentStageWithChecklist = stagesClone.filter(
			({ actions }, index) =>
				index <= indexCurrentStage && actions?.[0]?.name === STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD,
		);
		this.checkIfAnyStageHasVisibleChecklists();
	}
	private checkIfAnyStageHasVisibleChecklists(): void {
		if (!this.stagesBeforeCurrentStageWithChecklist?.length) {
			this.hasVisibleChecklists = false;
			return;
		}

		this.hasVisibleChecklists = this.stagesBeforeCurrentStageWithChecklist.some(stage => {
			const visibleCategories = this.checklistWithUploadActionModalService.getVisibleCategoriesForStage({
				stage,
				checklistValues: this.checklistValues,
				application: this.application,
				jobPost: this.jobPost,
				withFilteration: this.withFilteration,
			});
			return visibleCategories.some(({ check_list }) => check_list && check_list.length > 0);
		});
	}
}
