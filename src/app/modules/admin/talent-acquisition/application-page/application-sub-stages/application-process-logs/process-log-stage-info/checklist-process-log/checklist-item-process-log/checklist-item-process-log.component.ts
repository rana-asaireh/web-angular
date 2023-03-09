import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import {
	DROPDOWN_VALUES,
	DROPDOWN_VALUES_SECTION_TYPES,
	DYNAMIC_DOCUMENT,
	INPUT_BUILDER_TYPES,
} from '@shared/constants/inputs';
import { CHECKLIST_STATUS_CODE } from '@shared/constants/stages';
import { ChecklistAction, ChecklistResponse } from '@shared/models/checklist.mode';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { ProcessLog } from '@shared/models/process-logs.model';
import { CheckListItem } from '@shared/models/stages.model';
import { fromNgbDateToDate } from '@shared/utilities/dates';
import { downloadFile } from '@shared/utilities/download-file';
import { combineLatest } from 'rxjs';
import { ListService } from 'src/app/modules/admin/dropdown-values/list/list.service';

@Component({
	selector: 'hyr-checklist-item-process-log',
	templateUrl: './checklist-item-process-log.component.html',
	styleUrls: ['./checklist-item-process-log.component.scss'],
})
export class ChecklistItemProcessLogComponent implements OnInit {
	@Input() processLog!: ProcessLog;
	@Input() checklist!: CheckListItem;
	checklistValue?: string;
	checklistResponse?: ChecklistResponse;
	lastAction?: ChecklistAction;
	beforeLastAction?: ChecklistAction;
	CHECKLIST_STATUS_CODE = CHECKLIST_STATUS_CODE;
	DYNAMIC_DOCUMENT = DYNAMIC_DOCUMENT;

	constructor(private datePipe: DatePipe, private listService: ListService) {}

	ngOnInit(): void {
		this.loadChecklistValue();
	}

	loadChecklistValue(): void {
		this.checklistResponse = this.processLog.checklist?.find(
			(checklist: ChecklistResponse) => checklist.checklist._id === this.checklist._id,
		);
		if (this.checklistResponse && this.checklistResponse.actions.length) {
			const lastAction = this.checklistResponse.actions[0];
			if (this.checklist.document || this.checklist.input_definition?.type === DYNAMIC_DOCUMENT) {
				this.checklistValue = lastAction.file;
			} else if (lastAction.input_definition?.answer?.length) {
				if (this.checklist.input_definition?.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST) {
					this.checklistValue = this.checklist.input_definition.options
						?.filter(option => lastAction.input_definition.answer?.includes(option._id))
						?.map(option => option.option)
						.join(', ');
				} else if (this.checklist.input_definition?.type === INPUT_BUILDER_TYPES.DATE) {
					this.checklistValue =
						this.datePipe.transform(
							fromNgbDateToDate((lastAction.input_definition.answer[0] as any) as NgbDate),
						) || '';
				} else if (this.checklist.input_definition?.type === INPUT_BUILDER_TYPES.DROPDOWN_VALUES) {
					const dropdownId = lastAction.input_definition.answer[0];
					if (dropdownId) {
						if (this.checklist.input_definition.dropdown_values_key === DROPDOWN_VALUES.CITIES) {
							const countryCityId = dropdownId.split(',');
							if (countryCityId.length === 2) {
								combineLatest([
									this.listService.getItem(
										apiPaths.admin.dropdownValues.countries,
										countryCityId[0],
										DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
									),
									this.listService.getItem(
										apiPaths.admin.dropdownValues.cities,
										countryCityId[1],
										DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
									),
								]).subscribe((data: DropdownListItem[]) => {
									this.checklistValue = data[0]?.job_seeker + ' - ' + data[1]?.job_seeker;
								});
							}
						} else {
							this.listService
								.getItem(
									apiPaths.admin.dropdownValues[
										this.checklist.input_definition?.dropdown_values_key || ''
									],
									dropdownId,
									this.checklist.input_definition?.dropdown_values_type ||
										DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
									true,
								)
								.subscribe((data: DropdownListItem) => {
									this.checklistValue = data.job_seeker || data.job_post;
									if (lastAction.input_definition.comment) {
										this.checklistValue += ' , ' + lastAction.input_definition.comment;
									}
								});
						}
					}
				} else {
					this.checklistValue = lastAction.input_definition.answer.join(', ');
				}
			}

			if (lastAction.input_definition.comment) {
				this.checklistValue += ' , ' + lastAction.input_definition.comment;
			}
			this.lastAction = lastAction;
			if (this.checklistResponse.actions.length >= 2) {
				this.beforeLastAction = this.checklistResponse.actions[1];
			}
		}
	}

	downloadDocument(fileKey?: string): void {
		if (fileKey) {
			downloadFile(apiPaths.files.getFile.replace('{file_key}', fileKey));
		}
	}
}
