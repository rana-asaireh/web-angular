import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ActionCategory, Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ChecklistActionService } from '../checklist-with-upload-action-form/checklist-action.service';
import { ChecklistItemService } from '../checklist-with-upload-action-form/checklist-item/checklist-item.service';
import { trackById } from '@shared/utilities/helpers'; // Import trackById

@Component({
	selector: 'hyr-checklist-with-upload-action-modal',
	templateUrl: './checklist-with-upload-action-modal.component.html',
	styleUrls: ['./checklist-with-upload-action-modal.component.scss'],
	// changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChecklistWithUploadModalComponent implements OnInit {
	@Input() application!: Applicant;
	@Input() currentStage!: Stage;
	@Input() jobPost!: JobPostGETModel;
	@Input() status = '';
	@Input() withFilteration = false;
	@Output() actionPerformed = new EventEmitter();
	checklistValues!: { [key: string]: ChecklistResponse[] };
	loaded = false;
	currentLanguage = '';
	modalSchema!: ModalWrapper;
	showEmptyMessage = false;
	categories: ActionCategory[] = [];
	hasChanges = false;
	trackById = trackById;

	constructor(
		public activeModal: NgbActiveModal,
		private checklistActionService: ChecklistActionService,
		private currentUserService: CurrentUserService,
		private checklistItemService: ChecklistItemService,
	) {}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		if (this.currentStage?._id) {
			this.loadChecklistValues();
		}
		this.modalSchema = {
			title: this.currentStage?.translations?.[this.currentLanguage]?.name || this.currentStage?.name,
			isSubmitButtonShown: false,
		};
	}
	loadCategories() {
		if (this.currentStage && this.currentStage?.categories && this.checklistValues) {
			this.categories = this.currentStage?.categories.map(category =>
				this.checklistItemService.fillItems({
					category,
					application: this.application,
					jobPost: this.jobPost,
					checklistValues: this.checklistValues[category._id],
					withFilteration: this.withFilteration,
					shouldCheckStatus: true,
					isPendingActionsView: true,
				}),
			);
		}
		this.showEmptyMessage =
			this.categories?.every(category => {
				return !category.check_list?.length;
			}) || false;
	}

	checklistItemUpdated(): void {
		this.hasChanges = true;
		this.loadChecklistValues();
	}

	loadChecklistValues(): void {
		this.checklistActionService
			.getChecklistValues(this.application._id, this.currentStage?._id || '', this.status)
			.subscribe(
				(response: ChecklistResponse[]) => {
					// Group by category Id to be able to direct access
					this.checklistValues = response.reduce((results, item) => {
						(results[item.category._id] = results[item.category._id] || []).push(item);
						return results;
					}, {});
				},
				() => {},
				() => {
					this.loadCategories();
					this.loaded = true;
				},
			);
	}

	onCloseButtonClicked(): void {
		if (this.hasChanges) {
			this.actionPerformed.emit();
		}
	}
}
