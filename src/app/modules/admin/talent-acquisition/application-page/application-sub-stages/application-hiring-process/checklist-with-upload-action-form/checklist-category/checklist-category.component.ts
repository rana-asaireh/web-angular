import { ChecklistResponse } from '@shared/models/checklist.mode';
import { ActionCategory, Approver, CheckListItem, Stage } from '@shared/models/stages.model';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Applicant } from '@shared/models/applicant';
import { ChecklistItemService } from '../checklist-item/checklist-item.service';

@Component({
	selector: 'hyr-checklist-category',
	templateUrl: './checklist-category.component.html',
	styleUrls: ['./checklist-category.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChecklistCategoryComponent implements OnChanges, OnInit {
	@Input() editableMode = true;
	@Input() canDoActionOnJobApplication = true;
	@Input() category!: ActionCategory;
	@Input() currentStage: Stage | null = null;
	@Input() application!: Applicant;
	@Input() checklistValues!: ChecklistResponse[];
	@Input() jobPost: JobPostGETModel | null = null;
	@Input() isLast = false;
	@Input() isFirst = false;
	@Output() checklistItemUpdated = new EventEmitter();
	@Output() documentUpdated = new EventEmitter();
	constructor(private checklistItemService: ChecklistItemService) {}

	ngOnInit(): void {}

	ngOnChanges(): void {
		if (this.category) {
			this.fillItems();
		}
	}

	fillItems(): void {
		const checkListWithCurrentApprover = this.category?.check_list?.map((checkListItem: CheckListItem) => {
			const checklist = this.checklistValues?.find(
				checklistValuesItem => checklistValuesItem?.checklist?._id === checkListItem?._id,
			)?.checklist;

			return {
				...checkListItem,
				current_approver: checklist?.current_approver as Approver,
				can_confirm: checklist?.can_confirm as Approver[],
			};
		});

		this.category = {
			...this.category,
			check_list:
				checkListWithCurrentApprover?.filter(item => {
					if (item && item.input_definition) {
						item.input_definition.value = item.input_definition.answer;
					}
					return this.checklistItemService.showChecklistItem(item, this.jobPost, this.application);
				}) || [],
		};
	}

	getChecklistItemValueById(checklistItemId: string): ChecklistResponse | undefined {
		return this.checklistValues?.find((item: ChecklistResponse) => item.checklist._id === checklistItemId);
	}

	trackById(_: number, item: CheckListItem): string {
		return item._id;
	}
}
