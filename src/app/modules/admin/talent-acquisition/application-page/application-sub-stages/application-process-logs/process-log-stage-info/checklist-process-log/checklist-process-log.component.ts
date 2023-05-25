import { Component, Input, OnInit } from '@angular/core';
import { LANGUAGE } from '@shared/constants/website-settings';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { ProcessLog } from '@shared/models/process-logs.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-checklist-process-log',
	templateUrl: './checklist-process-log.component.html',
	styleUrls: ['./checklist-process-log.component.scss'],
})
export class ChecklistProcessLogComponent implements OnInit {
	@Input() processLog!: ProcessLog;
	checklistMap: { [param: string]: ChecklistResponse } = {};
	currentLanguage!: string;
	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN;
		this.assignChecklistValues();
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
}
