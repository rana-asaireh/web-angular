import { Injectable } from '@angular/core';
import { ActionCategory, Stage } from '@shared/models/stages.model';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { Applicant } from '@shared/models/applicant';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ChecklistItemService } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-item/checklist-item.service';

@Injectable({
	providedIn: 'root',
})
export class ChecklistWithUploadActionModalService {
	constructor(private checklistItemService: ChecklistItemService) {}

	// ::TODO: This function is being called twice,it's called only once in Check-list-With-Upload-Action-History-ModalComponent
	getVisibleCategoriesForStage({
		stage,
		checklistValues,
		application,
		jobPost,
		withFilteration,
	}: {
		stage: Stage;
		checklistValues: { [key: string]: ChecklistResponse[] };
		application: Applicant;
		jobPost: JobPostGETModel;
		withFilteration: boolean;
	}): ActionCategory[] {
		if (!stage?.categories) {
			return [];
		}
		return stage.categories
			.map(category => {
				const checklistValuesForCategory = checklistValues[category._id];
				if (!checklistValuesForCategory) {
					return null;
				}

				const filteredChecklist =
					category.check_list?.filter(checkListItem =>
						checklistValuesForCategory.some(valueItem => valueItem.checklist?._id === checkListItem._id),
					) || [];

				if (filteredChecklist.length === 0) {
					return null;
				}

				const categoryWithFilteredChecklist = {
					...category,
					check_list: filteredChecklist,
				};

				return this.checklistItemService.fillItems({
					category: categoryWithFilteredChecklist,
					application,
					jobPost,
					checklistValues: checklistValuesForCategory,
					withFilteration,
					isCompletedActionsView: true,
					shouldCheckStatus: true,
				});
			})
			.filter((category): category is ActionCategory => !!category);
	}
}
