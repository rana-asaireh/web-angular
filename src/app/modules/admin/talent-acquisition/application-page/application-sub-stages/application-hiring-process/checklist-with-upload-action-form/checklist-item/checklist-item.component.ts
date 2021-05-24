import { ChecklistResponse } from '@shared/models/checklist.mode';
import { ChecklistActionService } from './../checklist-action.service';
import { ActionCategory } from '@shared/models/stages.model';
import { ChecklistItemService } from './checklist-item.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Component, Input, ViewChild, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CheckListItem, Stage } from '@shared/models/stages.model';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FIXED_ROLES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { FilesService } from '@shared/services/files.service';
import { downloadFile } from '@shared/utilities/download-file';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-checklist-item',
	templateUrl: './checklist-item.component.html',
	styleUrls: ['./checklist-item.component.scss'],
})
export class ChecklistItemComponent implements OnChanges {
	@Input() item!: CheckListItem;
	@Input() currentStage!: Stage;
	@Input() currentCategory!: ActionCategory;
	@Input() itemValue!: ChecklistResponse | undefined;
	@Input() applicationId = '';
	@Output() checklistItemUpdated = new EventEmitter();
	@ViewChild('rejectChecklistItemModal') rejectChecklistItemModal: any;
	formGroup: FormGroup = new FormGroup({});
	inputField!: InputBase;
	currentUserType = '';
	readonly = false;
	constructor(
		private checklistItemService: ChecklistItemService,
		private inputsGeneratorService: InputsGeneratorService,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private checklistAction: ChecklistActionService,
		private filesService: FilesService,
		private modalService: NgbModal,
	) {}

	ngOnChanges(simepleChanges: SimpleChanges): void {
		this.itemValue = simepleChanges?.itemValue?.currentValue;
		this.inputField = this.checklistItemService.getItemInput(this.item);
		this.formGroup = this.inputsGeneratorService.generateFormGroup([this.inputField]);
		this.currentUserType = this.getCurrentUserType();
		this.readonly = this.readonlyChecklistItem();
		if (this.readonly) {
			this.formGroup.get(this.inputField.key)?.disable();
		}
	}

	checkboxUpdated(event: any): void {
		const updateChecklistItemPayload = {
			stage_id: this.currentStage._id,
			category_id: this.currentCategory._id,
			checklist_id: this.item._id,
			checked: false,
			file: '',
		};
		if (this.item.document) {
			updateChecklistItemPayload.file = event?.uploadResponse?.file_key || '';
		} else {
			updateChecklistItemPayload.checked = event?.control?.value || false;
		}
		this.checklistAction.updateChecklistItemValue(this.applicationId, updateChecklistItemPayload).subscribe(() => {
			this.toastService.show(this.translateService.instant('talent_acquisition.action_done_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.formGroup.get(this.inputField.key)?.disable();
			this.checklistItemUpdated.emit();
		});
	}
	closeModal(): void {
		this.modalService.dismissAll();
	}
	confirmReject($event: any): void {
		this.closeModal();
		this.checklistItemApproval(false, $event?.reason);
	}
	showChecklistItemRejectionModal(modalRef: any): void {
		this.modalService.open(modalRef, { centered: true });
	}
	checklistItemApproval(accepted = false, reason = ''): void {
		const checklistApprovalPayload = {
			stage_id: this.currentStage._id,
			category_id: this.currentCategory._id,
			checklist_id: this.item._id,
			accepted,
			reason,
		};

		this.checklistAction.checklistDocumentApproval(this.applicationId, checklistApprovalPayload).subscribe(() => {
			this.toastService.show(
				this.translateService.instant(
					`talent_acquisition.${accepted ? 'approved_done_successfully' : 'rejection_done_successfully'}`,
				),
				{
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			this.checklistItemUpdated.emit();
		});
	}
	isFileUploaded(): boolean {
		if (this.itemValue && this.item.document && this.itemValue.actions && this.itemValue.actions.length) {
			return true;
		}
		return false;
	}
	readonlyChecklistItem(): boolean {
		// TODO: set read only for already submitted items
		if (this.itemValue && this.itemValue.actions && this.itemValue.actions.length) {
			if (!this.item.document) {
				this.formGroup.get(this.inputField.key)?.patchValue(this.itemValue.actions[0].checked);
			}
			return true && !this.item.two_way_upload;
		}
		// return true if the current user role is listed in the "incharge" roles
		// check if recruiter
		if (this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key)) {
			return !this.item.incharge.includes(FIXED_ROLES.recruiter.name);
		}
		// check if candidate
		if (this.currentUserService.getUserType() === 'Jobseeker') {
			return !this.item.incharge.includes('Candidate');
		}
		// TODO: check if agency
		return false;
	}
	viewFile(): void {
		if (this.itemValue && this.itemValue.actions && this.itemValue.actions.length) {
			const fileName = this.itemValue.actions[this.itemValue.actions.length - 1].file || '';
			this.filesService.getFile(fileName).subscribe(res => {
				downloadFile(fileName, res);
			});
		}
	}

	canViewField(): boolean {
		if (!this.item.document) {
			return true;
		}

		if (this.getFieldStatus() === 'accepted') {
			return false;
		}

		if (this.item.document && !this.item.two_way_upload) {
			if (this.item.incharge.find((userType: string) => userType === this.currentUserType)) {
				return true;
			}
		}

		if (this.item.document && this.item.two_way_upload) {
			if (this.currentUserType === 'Recruiter') {
				if (!this.itemValue?.actions?.length || this.itemValue?.actions[0]?.created_by.type === 'Admin') {
					return true;
				}
			}
			if (this.itemValue?.actions && this.itemValue?.actions?.length) {
				return this.currentUserType === 'Candidate';
			}
		}

		return false;
	}
	canApproveReject(): boolean {
		if (
			this.item.document &&
			this.itemValue?.actions?.length &&
			this.itemValue?.actions[0]?.created_by?.type !== 'Admin'
		) {
			return this.currentUserType === 'Recruiter';
		}
		return false;
	}
	getCurrentUserType(): string {
		// check if recruiter
		if (this.currentUserService.isSuperAdmin() || this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key)) {
			return 'Recruiter';
		}
		// check if candidate
		if (this.currentUserService.getUserType() === 'Jobseeker') {
			return 'Candidate';
		}
		// check for agency
		if (this.currentUserService.getUserType() === 'Agency') {
			return 'Agency';
		}
		return '';
	}

	getFieldStatus(): string {
		if (
			this.itemValue?.actions?.length &&
			this.itemValue?.actions[0]?.response &&
			'accepted' in this.itemValue?.actions[0]?.response
		) {
			if (this.itemValue.actions[0]?.response.accepted) {
				return 'accepted';
			} else {
				return 'rejected';
			}
		}
		return 'pending';
	}

	hasReason(): any {
		return this.itemValue?.actions?.length && this.itemValue?.actions[0]?.response?.reason;
	}

	getReason(): any {
		if (this.hasReason()) {
			return this.itemValue?.actions[0]?.response?.reason;
		}
		return '';
	}
}
