import { ChecklistResponse } from '@shared/models/checklist.mode';
import { ChecklistActionService } from './../checklist-action.service';
import { ActionCategory } from './../../../../../../../../shared/models/stages.model';
import { ChecklistItemService } from './checklist-item.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CheckListItem, Stage } from '@shared/models/stages.model';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FIXED_ROLES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { FilesService } from '@shared/services/files.service';
import { downloadFile } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-checklist-item',
	templateUrl: './checklist-item.component.html',
	styleUrls: ['./checklist-item.component.scss'],
})
export class ChecklistItemComponent implements OnInit {
	@Input() item!: CheckListItem;
	@Input() currentStage!: Stage;
	@Input() currentCategory!: ActionCategory;
	@Input() itemValue!: ChecklistResponse | undefined;
	@Input() applicationId = '';

	formGroup: FormGroup = new FormGroup({});
	inputField!: InputBase;
	constructor(
		private checklistItemService: ChecklistItemService,
		private inputsGeneratorService: InputsGeneratorService,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private checklistAction: ChecklistActionService,
		private filesService: FilesService,
	) {}

	ngOnInit(): void {
		this.inputField = this.checklistItemService.getItemInput(this.item);
		this.formGroup = this.inputsGeneratorService.generateFormGroup([this.inputField]);
		if (this.readonlyChecklistItem()) {
			this.formGroup.get(this.inputField.key)?.disable();
		}

		console.log(this.itemValue);
	}

	checkboxUpdated(event: any): void {
		// TODO: integrate with BE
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
		});
	}

	readonlyChecklistItem(): boolean {
		// TODO set read only for already submitted items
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

	showChecklistItem(): boolean {
		// return true if the current user role is listed in the "incharge" roles
		// check if recruiter
		if (this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key)) {
			return true;
			// return this.item.incharge.includes(FIXED_ROLES.recruiter.name)
		}
		// check if candidate
		if (this.currentUserService.getUserType() === 'Jobseeker') {
			// TODO: set user types as constants
			return this.item.incharge.includes('Candidate');
		}
		// check for agency
		if (this.currentUserService.getUserType() === 'Agency') {
			// TODO: set user types as constants
			return this.item.incharge.includes('Agency') || this.item.incharge.includes('Candidate');
		}
		return false;
	}

	showUploadFileDialog($event: any): void {
		$event.target.closest('hyr-checklist-item').querySelector('#dropzoneTemplate').click();
	}

	viewFile(): void {
		if (this.itemValue && this.itemValue.actions && this.itemValue.actions.length) {
			const fileName = this.itemValue.actions[0].file || '';
			this.filesService.getFile(fileName).subscribe(res => {
				downloadFile(fileName, res);
			});
		}
	}
}
