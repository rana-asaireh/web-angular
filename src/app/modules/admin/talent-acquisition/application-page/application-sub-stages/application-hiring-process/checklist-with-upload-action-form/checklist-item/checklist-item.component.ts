import { USER_TYPES, CHECKLIST_STATUS, CHECKLIST_STATUS_CODE } from '@shared/constants';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { ChecklistActionService } from '../checklist-action.service';
import { ActionCategory } from '@shared/models/stages.model';
import { ChecklistItemService } from './checklist-item.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnInit } from '@angular/core';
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
import { ChecklistModalComponent } from './checklist-modal/checklist-modal.component';

@Component({
	selector: 'hyr-checklist-item',
	templateUrl: './checklist-item.component.html',
	styleUrls: ['./checklist-item.component.scss'],
})
export class ChecklistItemComponent implements OnInit, OnChanges {
	@Input() item!: CheckListItem;
	@Input() currentStage!: Stage;
	@Input() currentCategory!: ActionCategory;
	@Input() itemValue!: ChecklistResponse | undefined;
	@Input() applicationId = '';
	CHECKLIST_STATUS = CHECKLIST_STATUS;
	@Output() checklistItemUpdated = new EventEmitter();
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

	ngOnInit(): void {
		this.currentUserType = this.getCurrentUserType();
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.item.currentValue) {
			this.inputField = this.checklistItemService.getItemInput(this.item);
			this.readonly = this.readonlyChecklistItem();
			this.formGroup = this.inputsGeneratorService.generateFormGroup([this.inputField]);
			if (this.readonly) {
				this.formGroup.get(this.inputField.key)?.disable();
			}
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

	showChecklistItemRejectionModal(): void {
		const modal = this.modalService.open(ChecklistModalComponent, { centered: true });
		modal.result.then(
			(result: any) => {
				this.checklistItemApproval(false, result?.reason);
			},
			() => {},
		);
	}

	checklistItemApproval(accepted = false, reason = ''): void {
		const checklistApprovalPayload = {
			stage_id: this.currentStage._id,
			category_id: this.currentCategory._id,
			checklist_id: this.item._id,
			status: accepted ? CHECKLIST_STATUS_CODE.ACCEPTED : CHECKLIST_STATUS_CODE.REJECTED,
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
		return !!(this.item.document && this.itemValue?.actions?.length);
	}
	readonlyChecklistItem(): boolean {
		// if there is an action, that mean one of the incharge uploaded or checked the item, so we allow for other interaction only if it two way upload or or if the admin rejected the uploaded file
		if (this.itemValue?.actions?.length) {
			if (!this.item.document) {
				this.formGroup.get(this.inputField.key)?.patchValue(this.itemValue.actions[0].checked);
			}
			return !this.item.two_way_upload;
		}
		// return true if the current user role is listed in the "incharge" roles
		// check if recruiter
		if (this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key)) {
			return !this.item.incharge.includes(FIXED_ROLES.recruiter.name);
		}
		// check if candidate
		if (this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER) {
			return !this.item.incharge.includes(USER_TYPES.CANDIDATE);
		}
		// check if agency
		if (this.currentUserService.getUserType() === USER_TYPES.AGENCY) {
			return !this.item.incharge.includes(USER_TYPES.AGENCY);
		}
		return false;
	}
	viewFile(): void {
		if (this.itemValue?.actions?.length) {
			const fileName = this.itemValue.actions[this.itemValue.actions.length - 1].file || '';
			this.filesService.getFile(fileName).subscribe(res => {
				downloadFile(fileName, res);
			});
		}
	}

	canViewField(): boolean {
		/* if there is no document, then he can upload, notice we sure that he can upload because he can see this item */
		if (!this.item.document && this.getFieldStatus() === CHECKLIST_STATUS.REJECTED) {
			return true;
		}
		/* if accepted, then he can not upload it again */
		if (this.getFieldStatus() === CHECKLIST_STATUS.ACCEPTED) {
			return false;
		}

		/* if not accepted, then if he uploaded it before, he can upload a new one again */
		if (this.item.document && this.item.incharge.find((userType: string) => userType === this.currentUserType)) {
			return true;
		}

		/* 		if (this.item.two_way_upload) {
			if (this.currentUserType === 'Recruiter') {
				if (
					!this.itemValue?.actions?.length ||
					this.itemValue?.actions[0]?.created_by.type === USER_TYPES.ADMIN
				) {
					return true;
				}
			}
			if (this.itemValue?.actions && this.itemValue?.actions?.length) {
				return this.currentUserType === USER_TYPES.CANDIDATE;
			}
		} */

		return false;
	}
	canApproveReject(): boolean {
		if (
			this.item.document &&
			this.itemValue?.actions?.length &&
			this.itemValue?.actions[0]?.created_by?.type !== USER_TYPES.ADMIN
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
		if (this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER) {
			return USER_TYPES.CANDIDATE;
		}
		// check for agency
		if (this.currentUserService.getUserType() === USER_TYPES.AGENCY) {
			return USER_TYPES.AGENCY;
		}
		return '';
	}

	getFieldStatus(): string {
		if (
			this.itemValue?.actions?.length &&
			this.itemValue?.actions[0]?.response &&
			CHECKLIST_STATUS.ACCEPTED in this.itemValue?.actions[0]?.response
		) {
			if (this.itemValue.actions[0]?.response.status === CHECKLIST_STATUS_CODE.ACCEPTED) {
				return CHECKLIST_STATUS.ACCEPTED;
			} else {
				return CHECKLIST_STATUS.REJECTED;
			}
		}
		return CHECKLIST_STATUS.PENDING;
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
