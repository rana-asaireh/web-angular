import { USER_TYPES, CHECKLIST_STATUS, CHECKLIST_STATUS_CODE, IN_CHARGE } from '@shared/constants';
import { ChecklistAction, ChecklistResponse } from '@shared/models/checklist.mode';
import { ChecklistActionService } from '../checklist-action.service';
import { ActionCategory } from '@shared/models/stages.model';
import { ChecklistItemService } from './checklist-item.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Component, Input, Output, EventEmitter, OnChanges, OnInit, ChangeDetectionStrategy } from '@angular/core';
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
import { User } from '@shared/models/user.model';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';

@Component({
	selector: 'hyr-checklist-item',
	templateUrl: './checklist-item.component.html',
	styleUrls: ['./checklist-item.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChecklistItemComponent implements OnInit, OnChanges {
	@Input() item!: CheckListItem;
	@Input() currentStage!: Stage;
	@Input() currentCategory!: ActionCategory;
	@Input() itemValue: ChecklistResponse | undefined;
	@Input() applicationId = '';
	@Output() checklistItemUpdated = new EventEmitter();
	CHECKLIST_STATUS = CHECKLIST_STATUS;
	formGroup: FormGroup | undefined;
	inputField!: InputBase;
	enabledChecklistItem = false;
	currentUserObject: User | undefined;
	lastAction: ChecklistAction | undefined;
	inChargePriorityRankMatrix = {
		[IN_CHARGE.RECRUITER]: 3,
		[IN_CHARGE.AGENCY]: 2,
		[IN_CHARGE.CANDIDATE]: 1,
	};
	inputSchema: any;
	inchargeSortedByPriority: string[] = [];
	constructor(
		private checklistItemService: ChecklistItemService,
		private inputsGeneratorService: InputsGeneratorService,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private checklistAction: ChecklistActionService,
		private filesService: FilesService,
		private modalService: NgbModal,
		private inputsGenerator: InputsGeneratorService,
	) {}

	ngOnInit(): void {
		this.currentUserObject = this.currentUserService.getUserData().user;
		this.prepareForm();
	}

	ngOnChanges(): void {
		this.prepareForm();
	}

	prepareForm(): void {
		this.lastAction = this.getLastItem(this.itemValue?.actions || []) as ChecklistAction;
		this.enabledChecklistItem = this.isEnabledChecklistItem();
		this.inchargeSortedByPriority = this.getInchargeSortedByPriority(this.item.incharge);
		if (this.item) {
			if (!this.formGroup) {
				this.inputField = this.checklistItemService.getItemInput(this.item);
				this.formGroup = this.inputsGeneratorService.generateFormGroup([this.inputField]);
			}
			if (this.enabledChecklistItem) {
				this.formGroup.get(this.inputField.key)?.enable();
			} else {
				this.formGroup.get(this.inputField.key)?.disable();
			}
		}
		if (this.itemValue && this.formGroup && !this.item?.document) {
			Promise.resolve().then(() => {
				this.formGroup?.patchValue({
					[this.inputField.key]: this.lastAction?.checked,
				});
			});
		}

		this.inputSchema = new TextArea({
			key: this.item.input_definition.label,
			label: this.item.input_definition.label,
			value: this.item.input_definition.answer ? this.item.input_definition.answer[0] : '',
			placeholder: this.item.input_definition.placeholder
				? this.item.input_definition.placeholder
				: this.item.input_definition.label,
			validation: {
				required: this.item.input_definition?.validations?.exists,
			},
		});

		this.formGroup?.addControl(this.inputSchema.key, this.inputsGenerator.generateFormControl(this.inputSchema));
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

	isEnabledChecklistItem(): boolean {
		if (this.item.two_way_upload) {
			const firstUploader = this.inchargeSortedByPriority[0];
			const secondUploader = this.inchargeSortedByPriority[1];
			if (this.lastAction) {
				return (
					((this.lastAction.response?.status !== CHECKLIST_STATUS_CODE.ACCEPTED ||
						this.lastAction.created_by.type === USER_TYPES.ADMIN) &&
						this.currentUserObject?._id === this.lastAction.created_by._id) ||
					(this.lastAction.response?.status === CHECKLIST_STATUS_CODE.ACCEPTED &&
						this.currentUserObject?._id !== this.lastAction.created_by._id &&
						this.mapUserTypeToIncharge() === secondUploader)
				);
			} else {
				return this.mapUserTypeToIncharge() === firstUploader;
			}
		}
		if (this.currentUserService.isSuperAdmin()) {
			return true;
		}
		// if there is an action, that mean one of the incharge uploaded or checked the item
		if (this.lastAction) {
			return (
				// or if the admin rejected the uploaded file
				this.lastAction.response?.status === CHECKLIST_STATUS_CODE.REJECTED ||
				// or if the same user want to uncheck what he checked or is admin, he can upload whenever and what ever
				(this.lastAction.created_by._id === this.currentUserObject?._id &&
					(!this.item.document || this.lastAction.created_by.type === USER_TYPES.ADMIN)) ||
				// or if the uploader of the file want to upload another one before it get approved
				(this.lastAction.response?.status !== CHECKLIST_STATUS_CODE.ACCEPTED &&
					this.lastAction.created_by._id === this.currentUserObject?._id &&
					this.item.document)
			);
		}
		// return true if the current user role is listed in the "incharge" roles
		// check if recruiter
		if (this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key)) {
			return this.item.incharge.includes(IN_CHARGE.RECRUITER);
		}
		// check if candidate
		if (this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER) {
			return this.item.incharge.includes(IN_CHARGE.CANDIDATE);
		}
		// check if agency
		if (this.currentUserService.getUserType() === USER_TYPES.AGENCY) {
			return this.item.incharge.includes(IN_CHARGE.AGENCY);
		}
		return false;
	}

	isCurrentUserTheFirstUploader(): boolean {
		return this.item.two_way_upload && !this.lastAction;
	}

	getTwoWayUploadCurrentIncharge(): string {
		if (this.lastAction) {
			return this.inchargeSortedByPriority[1];
		}
		return this.inchargeSortedByPriority[0];
	}

	canApproveReject(): boolean {
		// recruiter can always reject/approve if one way upload or if two ways upload but the first has uploaded
		if (
			this.item.document &&
			(this.currentUserService.isSuperAdmin() ||
				this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key)) &&
			this.getLastItem(this.itemValue?.actions || [])?.created_by?.type !== USER_TYPES.ADMIN &&
			(!this.item.two_way_upload || this.getLastItem(this.itemValue?.actions || [])?.file)
		) {
			return true;
		}
		return false;
	}
	viewFile(): void {
		if (this.itemValue?.actions?.length) {
			const fileName = this.getLastItem(this.itemValue.actions)?.file || '';
			this.filesService.getFile(fileName).subscribe(res => {
				downloadFile(fileName, res);
			});
		}
	}
	getFieldStatus(): string {
		const lastActionResponse = this.getLastItem(this.itemValue?.actions || [])?.response;
		if (lastActionResponse) {
			if (CHECKLIST_STATUS_CODE.ACCEPTED === lastActionResponse?.status) {
				return CHECKLIST_STATUS.ACCEPTED;
			} else if (CHECKLIST_STATUS_CODE.PENDING === lastActionResponse?.status) {
				return CHECKLIST_STATUS.PENDING;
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

	getLastItem(array: any[]): any {
		// backend always put the latest action as the first one
		return array[0];
	}

	getInchargeSortedByPriority(inchargeArray: string[]): string[] {
		return inchargeArray.sort((inchargeA, inchargeB) => {
			return this.inChargePriorityRankMatrix[inchargeB] - this.inChargePriorityRankMatrix[inchargeA];
		});
	}

	mapUserTypeToIncharge(): string {
		if (this.currentUserService.getUserType() === USER_TYPES.ADMIN) {
			return IN_CHARGE.RECRUITER;
		} else if (this.currentUserService.getUserType() === USER_TYPES.AGENCY) {
			return IN_CHARGE.AGENCY;
		} else if (this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER) {
			return IN_CHARGE.CANDIDATE;
		}
		return '';
	}

	isFieldStatusVisible(): boolean {
		// the current user can see the status if he did the last action or if he is greater in priority than who did the last action
		// notice also, if the super admin or the recruiter did the action, we will not show approved status, it will be approved automatically and there is no need to show approved for something the admin did
		const whoDidTheLastAction = this.lastAction?.created_by;
		return (
			whoDidTheLastAction?.type !== USER_TYPES.ADMIN &&
			(this.currentUserObject?._id === whoDidTheLastAction?._id ||
				// if job seeker did the last action, agency and admin can see its status
				((this.currentUserService.getUserType() === USER_TYPES.ADMIN ||
					this.currentUserService.getUserType() === USER_TYPES.AGENCY) &&
					whoDidTheLastAction?.type === USER_TYPES.JOB_SEEKER) ||
				// if agency did the last action, admin can see it
				(this.currentUserService.getUserType() === USER_TYPES.ADMIN &&
					whoDidTheLastAction?.type === USER_TYPES.AGENCY) ||
				this.currentUserService.isSuperAdmin())
		);
	}

	saveItem(): void {
		const updateChecklistItemPayload = {
			stage_id: this.currentStage._id,
			category_id: this.currentCategory._id,
			checklist_id: this.item._id,
			checked: false,
			file: '',

			input_definition: {
				...this.item.input_definition,
				answer: this.getInputDefinitionAnswers(),
			},
		};
		this.checklistAction.updateChecklistItemValue(this.applicationId, updateChecklistItemPayload).subscribe(() => {
			this.toastService.show(this.translateService.instant('talent_acquisition.action_done_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.checklistItemUpdated.emit();
		});
	}

	getInputDefinitionAnswers(): any {
		const formValues = this.formGroup?.value;
		return formValues[this.item.input_definition.label];
	}
}
