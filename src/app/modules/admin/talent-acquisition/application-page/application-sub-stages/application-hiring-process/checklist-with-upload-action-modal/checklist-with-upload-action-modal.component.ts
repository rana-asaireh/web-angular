import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { Stage } from '@shared/models/stages.model';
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
	modalSchema: ModalWrapper = { title: this.currentStage.name, isSubmitButtonShown: false, type: 'info' };

	constructor(public activeModal: NgbActiveModal, private checklistActionService: ChecklistActionService) {}

	ngOnInit(): void {
		if (this.currentStage?._id) {
			this.loadChecklistValues();
		}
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
