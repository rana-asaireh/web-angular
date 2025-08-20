import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { NgbDate, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { ModalComponent } from '@shared/components/modal/modal.component';
import {
	DROPDOWN_VALUES,
	DROPDOWN_VALUES_SECTION_TYPES,
	DYNAMIC_DOCUMENT,
	INPUT_BUILDER_TYPES,
	VISA_MANAGEMENT,
} from '@shared/constants/inputs';
import { CHECKLIST_STATUS_CODE } from '@shared/constants/stages';
import { ChecklistAction, ChecklistResponse, StatusResponse } from '@shared/models/checklist.mode';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { ProcessLog } from '@shared/models/process-logs.model';
import { CheckListItem } from '@shared/models/stages.model';
import { VisaManagementItemGetModel } from '@shared/models/visa-management.model';
import { FilesService } from '@shared/services/files.service';
import { fromNgbDateToDate } from '@shared/utilities/dates';
import { combineLatest } from 'rxjs';
import { ListService } from 'src/app/modules/admin/dropdown-values/list/list.service';
import { VisaManagementService } from 'src/app/modules/admin/visa-management/service/visa-management.service';
import { VisaDetailsComponent } from 'src/app/modules/admin/visa-management/visa-management-list/visa-management-item/visa-details/visa-details.component';
import { ChecklistItemCandidateHistory } from '@shared/constants/checklist-item-candidate-history';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-checklist-item-candidate-history',
	templateUrl: './checklist-item-candidate-history.component.html',
	styleUrls: ['./checklist-item-candidate-history.component.scss'],
})
export class ChecklistItemCandidateHistoryComponent implements OnInit {
	@Input() processLog!: ProcessLog;
	@Input() checklist!: CheckListItem;
	checklistValue?: string;
	checklistResponse?: ChecklistResponse;
	lastAction?: ChecklistAction;
	beforeLastAction?: ChecklistAction;
	DYNAMIC_DOCUMENT = DYNAMIC_DOCUMENT;
	VISA_MANAGEMENT = VISA_MANAGEMENT;
	visa?: VisaManagementItemGetModel;
	statusItems: ChecklistItemCandidateHistory[] = [];
	inputDefinitionType = '';
	isDynamicDocument = false;
	isTypeVisaManagement = false;
	isDocument = false;
	lastActionResponse?: StatusResponse;

	constructor(
		private datePipe: DatePipe,
		private listService: ListService,
		private modalService: NgbModal,
		private visaManagementService: VisaManagementService,
		private filesService: FilesService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.inputDefinitionType = this.checklist.input_definition?.type || '';
		this.isDynamicDocument = this.checklist.input_definition?.type === DYNAMIC_DOCUMENT;
		this.isTypeVisaManagement = this.checklist.input_definition?.type === VISA_MANAGEMENT;
		this.isDocument = this.checklist.document;
		this.loadChecklistValue();
		this.prepareStatusItems();
	}

	private prepareStatusItems() {
		const response = this.lastAction?.response;

		if (!response) {
			this.statusItems = [];
			return;
		}

		this.statusItems = [
			{
				show: response.status === CHECKLIST_STATUS_CODE.ACCEPTED,
				cssClass: 'text-success',
				iconClass: 'text-success',
				translationKey: 'talent_acquisition.accepted',
			},
			{
				show: response.status === CHECKLIST_STATUS_CODE.REJECTED,
				cssClass: 'text-danger',
				iconClass: 'text-danger',
				translationKey: 'talent_acquisition.rejected',
			},
			{
				show: response.status === CHECKLIST_STATUS_CODE.CONFIRMED,
				cssClass: 'text-success',
				iconClass: 'text-success',
				translationKey: 'talent_acquisition.confirmed',
			},
		];
	}

	loadChecklistValue(): void {
		this.checklistResponse = this.processLog.checklist?.find(
			(checklist: ChecklistResponse) => checklist.checklist._id === this.checklist._id,
		);
		if (this.checklistResponse?.actions?.length) {
			this.processChecklistActions();
		}
	}
	loadInputDefinitionAnswers({ lastAction }: { lastAction: ChecklistAction }): void {
		if (!lastAction.input_definition?.answer?.length) {
			return;
		}
		const inputDefinitionAnswers = lastAction.input_definition.answer;
		if (this.checklist?.input_definition && this.inputDefinitionType === INPUT_BUILDER_TYPES.DROPDOWN_LIST) {
			this.checklistValue = this.checklist.input_definition.options
				?.filter(option => inputDefinitionAnswers?.includes(option._id))
				?.map(option => option.option)
				.join(this.translateService.instant('others.comma_v4'));
		} else if (this.inputDefinitionType === INPUT_BUILDER_TYPES.DATE) {
			this.checklistValue =
				this.datePipe.transform(fromNgbDateToDate((inputDefinitionAnswers[0] as any) as NgbDate)) || '';
		} else if (this.inputDefinitionType === INPUT_BUILDER_TYPES.DROPDOWN_VALUES) {
			const dropdownId = inputDefinitionAnswers[0];
			if (dropdownId) {
				if (this.checklist?.input_definition?.dropdown_values_key === DROPDOWN_VALUES.CITIES) {
					const countryCityId = dropdownId.split(this.translateService.instant('others.comma_v4'));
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
							this.checklistValue = `${data[0]?.job_seeker} - ${data[1]?.job_seeker}`;
						});
					}
				} else {
					this.listService
						.getItem(
							apiPaths.admin.dropdownValues[this.checklist.input_definition?.dropdown_values_key || ''],
							dropdownId,
							this.checklist.input_definition?.dropdown_values_type ||
								DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
							true,
						)
						.subscribe((data: DropdownListItem) => {
							this.checklistValue = data.job_seeker || data.job_post;
							if (lastAction.input_definition.comment) {
								this.checklistValue +=
									this.translateService.instant('others.comma_v4') +
									lastAction.input_definition.comment;
							}
						});
				}
			}
		} else if (this.isTypeVisaManagement) {
			const visaId = lastAction.input_definition.answer[0];
			if (visaId) {
				this.visaManagementService.getVisa(visaId, true).subscribe(visa => {
					this.visa = visa;
					this.checklistValue = this.visa.visa_number.toString();
				});
			}
		} else {
			this.checklistValue = lastAction.input_definition.answer.join(
				this.translateService.instant('others.comma_v4'),
			);
		}
	}
	processChecklistActions(): void {
		if (this.checklistResponse?.actions?.length) {
			const lastAction = this.checklistResponse.actions[0];
			if (this.checklist.document || this.isDynamicDocument) {
				this.checklistValue = lastAction.file;
			} else if (lastAction.input_definition?.answer?.length) {
				this.loadInputDefinitionAnswers({ lastAction });
			}
			if (lastAction.input_definition.comment) {
				this.checklistValue +=
					this.translateService.instant('others.comma_v4') + lastAction.input_definition.comment;
			}
			this.lastAction = lastAction;
			if (this.checklistResponse.actions.length >= 2) {
				this.beforeLastAction = this.checklistResponse.actions[1];
			}
			this.lastActionResponse = this.lastAction?.response;
		}
	}

	downloadDocument({ fileKey }: { fileKey: string }): void {
		this.filesService.downloadFile({ fileKey });
	}

	openVisaDetailsModal(): void {
		const modal = this.modalService.open(VisaDetailsComponent);
		modal.componentInstance.visa = this.visa;
		modal.result.then(() => {}).catch(() => {});
	}

	openReasonModal(): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.isSubmitButtonShown = false;
		modalReference.componentInstance.header = 'talent_acquisition.reason_v2';
		modalReference.componentInstance.body = this.lastAction?.response?.reason;
	}
	get hasValidStatus(): boolean {
		return (
			this.lastAction?.response?.status !== undefined &&
			this.lastAction.response.status !== CHECKLIST_STATUS_CODE.PENDING
		);
	}
}
