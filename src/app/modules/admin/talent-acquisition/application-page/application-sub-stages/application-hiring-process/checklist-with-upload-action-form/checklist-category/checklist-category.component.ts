import { ChecklistResponse } from '@shared/models/checklist.mode';
import { ActionCategory, CheckListItem, Stage } from '@shared/models/stages.model';
import {
	ChangeDetectionStrategy,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	Output,
	SimpleChanges,
} from '@angular/core';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Applicant } from '@shared/models/applicant';

@Component({
	selector: 'hyr-checklist-category',
	templateUrl: './checklist-category.component.html',
	styleUrls: ['./checklist-category.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChecklistCategoryComponent implements OnChanges {
	@Input() editableMode = true;
	@Input() canDoActionOnJobApplication = true;
	@Input() category!: ActionCategory;
	@Input() currentStage: Stage | null = null;
	@Input() application!: Applicant;
	@Input() checklistValues!: ChecklistResponse[];
	@Input() jobPost: JobPostGETModel | null = null;
	@Input() withFilteration = false;
	@Output() checklistItemUpdated = new EventEmitter();
	@Output() documentUpdated = new EventEmitter();

	ngOnChanges(changes: SimpleChanges): void {
		if (!!changes.category?.currentValue) {
			this.sortChecklistsByOrder();
		}
	}

	sortChecklistsByOrder(): void {
		this.category.check_list = this.category.check_list?.sort((checklist1, checklist2) => {
			return checklist1.order > checklist2.order ? 1 : checklist1.order === checklist2.order ? 0 : -1;
		});
	}

	getChecklistItemValueById(checklistItemId: string): ChecklistResponse | undefined {
		return this.checklistValues?.find((item: ChecklistResponse) => item.checklist._id === checklistItemId);
	}

	trackById(_: number, item: CheckListItem): string {
		return item._id;
	}
}
