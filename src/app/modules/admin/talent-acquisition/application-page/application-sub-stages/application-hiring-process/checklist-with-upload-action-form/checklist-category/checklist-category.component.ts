import { ChecklistResponse } from '@shared/models/checklist.mode';
import { ActionCategory, Stage } from '@shared/models/stages.model';
import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-checklist-category',
	templateUrl: './checklist-category.component.html',
	styleUrls: ['./checklist-category.component.scss'],
})
export class ChecklistCategoryComponent implements OnInit {
	@Input() category!: ActionCategory;
	@Input() currentStage!: Stage;
	@Input() applicationId = '';
	@Input() checklistValues!: ChecklistResponse[];
	constructor() {}

	ngOnInit(): void {}

	getChecklistItemValueById(checklistItemId: string): ChecklistResponse | undefined {
		return this.checklistValues?.find((item: ChecklistResponse) => item.checklist._id === checklistItemId);
	}
}
