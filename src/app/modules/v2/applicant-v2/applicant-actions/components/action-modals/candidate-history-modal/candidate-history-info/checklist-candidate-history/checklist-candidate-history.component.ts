import { Component, Input, OnInit } from '@angular/core';
import { CHECKLIST_STATUS_CODE } from '@shared/constants/stages';
import { LANGUAGE } from '@shared/constants/website-settings';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { ProcessLog } from '@shared/models/process-logs.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActionCategory } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-checklist-candidate-history',
	templateUrl: './checklist-candidate-history.component.html',
	styleUrls: ['./checklist-candidate-history.component.scss'],
})
export class ChecklistCandidateHistoryComponent implements OnInit {
	@Input() processLog!: ProcessLog;
	checklistMap: { [param: string]: ChecklistResponse } = {};
	currentLanguage!: string;
	private readonly HIGHLIGHTED_STATUSES = [
		CHECKLIST_STATUS_CODE.ACCEPTED,
		CHECKLIST_STATUS_CODE.REJECTED,
		CHECKLIST_STATUS_CODE.CONFIRMED,
	];
	filteredCategories: ActionCategory[] = [];

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN;
		this.assignChecklistValues();
		this.filterCategoriesWithHighlight();
	}
	private filterCategoriesWithHighlight(): void {
		this.filteredCategories = (this.processLog.stage?.categories || []).filter(category =>
			this.hasHighlightedChecklist(category),
		);
	}

	assignChecklistValues(): void {
		this.checklistMap = {};
		this.processLog.checklist.forEach((checklist: ChecklistResponse) => {
			if (checklist.hospital) {
				const hospitalObj = (checklist.hospital as unknown) as DropdownListItem;
				checklist.hospital =
					hospitalObj.translations?.[this.currentLanguage]?.job_post || hospitalObj?.job_post || '';
			}
			this.checklistMap[checklist.checklist._id] = checklist;
		});
	}

	hasHighlightedChecklist(category: ActionCategory): boolean {
		return (
			category?.check_list?.some(checklist => {
				const checklistResponse = this.checklistMap[checklist._id];
				const firstActionStatus = checklistResponse?.actions?.[0]?.response?.status;
				return firstActionStatus !== undefined && this.HIGHLIGHTED_STATUSES.includes(firstActionStatus);
			}) ?? false
		);
	}
}
