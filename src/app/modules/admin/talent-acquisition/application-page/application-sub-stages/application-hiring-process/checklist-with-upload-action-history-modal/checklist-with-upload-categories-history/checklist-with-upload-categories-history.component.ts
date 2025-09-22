import { Component, Input, OnInit } from '@angular/core';
import { trackById } from '@shared/utilities/helpers';
import { Applicant } from '@shared/models/applicant';
import { ActionCategory, Stage } from '@shared/models/stages.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ChecklistItemService } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-item/checklist-item.service';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-checklist-with-upload-categories-history',
	templateUrl: './checklist-with-upload-categories-history.component.html',
	styleUrls: ['./checklist-with-upload-categories-history.component.scss'],
})
export class ChecklistWithUploadCategoriesHistoryComponent implements OnInit {
	@Input() application!: Applicant;
	@Input() currentStage!: Stage;
	@Input() jobPost!: JobPostGETModel;
	@Input() isLoading = false;
	@Input() editableMode = false;
	@Input() checklistValues!: { [key: string]: ChecklistResponse[] };
	@Input() withFilteration = false;
	trackById = trackById;
	categories: ActionCategory[] = [];
	showStage = false;
	currentLanguage = '';

	constructor(private currentUserService: CurrentUserService, private checklistItemService: ChecklistItemService) {}

	ngOnInit(): void {
		this.loadCategories();
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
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
		this.showStage =
			this.categories?.some(category => {
				return category.check_list?.length;
			}) || false;
	}
}
