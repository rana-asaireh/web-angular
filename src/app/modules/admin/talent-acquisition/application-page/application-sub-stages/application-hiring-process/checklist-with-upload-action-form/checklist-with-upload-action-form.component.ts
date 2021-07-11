import { Stage } from '@shared/models/stages.model';
import { ChecklistActionService } from './checklist-action.service';
import { Component, Input, OnInit } from '@angular/core';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { JobPostGETModel } from '@shared/models/job-post.model';

@Component({
	selector: 'hyr-checklist-with-upload-action-form',
	templateUrl: './checklist-with-upload-action-form.component.html',
	styleUrls: ['./checklist-with-upload-action-form.component.scss'],
})
export class ChecklistWithUploadFormComponent implements OnInit {
	@Input() applicationId = '';
	@Input() currentStage!: any;
	@Input() jobPost!: JobPostGETModel;
	checklistValues!: ChecklistResponse[];
	loaded = false;
	stage!: Stage;

	constructor(private checklistActionService: ChecklistActionService) {}

	ngOnInit(): void {
		this.stage = this.currentStage.stage ? this.currentStage.stage : this.currentStage;
		this.loadChecklistValues();
	}

	loadChecklistValues(): void {
		this.checklistActionService.getChecklistValues(this.applicationId, this.stage._id).subscribe(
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
