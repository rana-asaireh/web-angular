import { ChecklistActionService } from './checklist-action.service';
import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Stage } from '@shared/models/stages.model';
import { Applicant } from '@shared/models/applicant';

@Component({
	selector: 'hyr-checklist-with-upload-action-form',
	templateUrl: './checklist-with-upload-action-form.component.html',
	styleUrls: ['./checklist-with-upload-action-form.component.scss'],
})
export class ChecklistWithUploadFormComponent implements OnInit, OnChanges {
	@Input() application!: Applicant;
	@Input() currentStage: Stage | null = null;
	@Input() jobPost!: JobPostGETModel;
	checklistValues!: ChecklistResponse[];
	loaded = false;

	constructor(private checklistActionService: ChecklistActionService) {}

	ngOnInit(): void {
		if (this.currentStage?._id) {
			this.loadChecklistValues();
		}
	}
	ngOnChanges(): void {
		if (this.currentStage?._id) {
			this.loadChecklistValues();
		}
	}

	loadChecklistValues(): void {
		this.checklistActionService.getChecklistValues(this.application._id, this.currentStage?._id || '').subscribe(
			(response: ChecklistResponse[]) => {
				this.checklistValues = response;
			},
			() => {},
			() => {
				this.loaded = true;
			},
		);
	}

	getChecklistValueByCategory(categoryId: string): ChecklistResponse[] {
		return this.checklistValues.filter((item: ChecklistResponse) => item.category._id === categoryId);
	}
}
