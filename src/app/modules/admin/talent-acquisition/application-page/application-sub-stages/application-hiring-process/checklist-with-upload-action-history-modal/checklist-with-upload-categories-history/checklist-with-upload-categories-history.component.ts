import { Component, Input, OnInit } from '@angular/core';
import { trackById } from '@shared/utilities/helpers';
import { Applicant } from '@shared/models/applicant';
import { ActionCategory, Stage } from '@shared/models/stages.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ChecklistWithUploadActionModalService } from '../checklist-with-upload-action-modal.service';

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
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.onboarding_form_history',
	};
	showStage = false;
	currentLanguage = '';

	constructor(
		private currentUserService: CurrentUserService,
		private checklistWithUploadActionModalService: ChecklistWithUploadActionModalService,
	) {}

	ngOnInit(): void {
		this.loadCategories();
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	loadCategories() {
		this.categories = this.checklistWithUploadActionModalService.getVisibleCategoriesForStage({
			stage: this.currentStage,
			checklistValues: this.checklistValues,
			application: this.application,
			jobPost: this.jobPost,
			withFilteration: this.withFilteration,
		});

		this.showStage = this.categories.some(category => category.check_list && category.check_list.length > 0);
	}
}
