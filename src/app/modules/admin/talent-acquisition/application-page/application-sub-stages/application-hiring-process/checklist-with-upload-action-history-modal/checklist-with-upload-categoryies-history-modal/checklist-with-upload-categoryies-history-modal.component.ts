import { Component, Input, OnInit } from '@angular/core';
import { trackById } from '@shared/utilities/helpers';
import { Applicant } from '@shared/models/applicant';
import { ActionCategory, Stage } from '@shared/models/stages.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ChecklistItemService } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-item/checklist-item.service';
import { ChecklistResponse } from '@shared/models/checklist.mode';

@Component({
	selector: 'hyr-checklist-with-upload-categoryies-history-modal',
	templateUrl: './checklist-with-upload-categoryies-history-modal.component.html',
	styleUrls: ['./checklist-with-upload-categoryies-history-modal.component.scss'],
})
export class ChecklistWithUploadCategoryiesHistoryModalComponent implements OnInit {
	@Input() application!: Applicant;
	@Input() currentStage!: Stage;
	@Input() jobPost!: JobPostGETModel;
	@Input() loaded = false;
	@Input() editableMode = false;
	@Input() checklistValues!: { [key: string]: ChecklistResponse[] };
	@Input() withFilteration = false;
	trackById = trackById;
	categories: ActionCategory[] = [];
	showEmptyMessage = false;

	constructor(private checklistItemService: ChecklistItemService) {}

	ngOnInit(): void {
		this.loadCategories();
	}

	loadCategories() {
		if (this.currentStage && this.currentStage?.categories) {
			this.categories = this.currentStage?.categories.map(category =>
				this.checklistItemService.fillItems({
					category,
					application: this.application,
					jobPost: this.jobPost,
					checklistValues: this.checklistValues[category._id],
					withFilteration: this.withFilteration,
				}),
			);
		}
		this.showEmptyMessage =
			this.categories?.every(category => {
				return !category.check_list?.length;
			}) || false;
	}
}
