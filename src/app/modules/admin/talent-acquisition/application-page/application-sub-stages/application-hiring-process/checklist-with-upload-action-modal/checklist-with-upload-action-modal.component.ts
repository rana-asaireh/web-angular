import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ChecklistActionService } from '../checklist-with-upload-action-form/checklist-action.service';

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
	checklistValues!: { [key: string]: ChecklistResponse[] };
	loaded = false;
	currentLanguage = '';
	modalSchema!: ModalWrapper;
	showEmptyMessage = false;
	constructor(
		public activeModal: NgbActiveModal,
		private checklistActionService: ChecklistActionService,
		private currentUserService: CurrentUserService,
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
		this.showEmptyMessage =
			this.currentStage.categories?.every(category => {
				return !category.check_list?.length;
			}) || false;
	}

	loadChecklistValues(): void {
		this.checklistActionService.getChecklistValues(this.application._id, this.currentStage?._id || '').subscribe(
			(response: ChecklistResponse[]) => {
				// Group by category Id to be able to direct access
				this.checklistValues = response.reduce((results, item) => {
					(results[item.category._id] = results[item.category._id] || []).push(item);
					return results;
				}, {});
			},
			() => {},
			() => {
				this.loaded = true;
			},
		);
	}
}
