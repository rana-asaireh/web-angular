import { ChecklistActionService } from './checklist-action.service';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Stage } from '@shared/models/stages.model';
import { Applicant } from '@shared/models/applicant';
import { TalentAcquisitionService } from '../../../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-checklist-with-upload-action-form',
	templateUrl: './checklist-with-upload-action-form.component.html',
	styleUrls: ['./checklist-with-upload-action-form.component.scss'],
})
export class ChecklistWithUploadFormComponent implements OnInit, OnChanges {
	@Input() editableMode = true;
	@Input() application!: Applicant;
	@Input() currentStage: Stage | null = null;
	@Input() jobPost!: JobPostGETModel;
	@Output() checklistItemUpdated = new EventEmitter();
	@Output() documentUpdated = new EventEmitter();
	checklistValues!: ChecklistResponse[];
	loaded = false;

	constructor(
		private checklistActionService: ChecklistActionService,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	ngOnInit(): void {
		this.getStageToView();
		if (this.currentStage?._id) {
			this.loadChecklistValues();
		}
	}

	getStageToView(): void {
		if (!this.editableMode) {
			this.talentAcquisitionService.stageToViewObservable$.subscribe((stageToView: any) => {
				console.log('stageToViewstageToViewstageToView', stageToView);
				this.currentStage = { ...stageToView };
				this.loadChecklistValues();
			});
		}
	}

	ngOnChanges(): void {
		if (this.currentStage?._id) {
			this.loadChecklistValues();
		}
	}

	loadChecklistValues(): void {
		this.checklistItemUpdated.emit();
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
