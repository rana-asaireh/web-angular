import { ChecklistItemService } from './checklist-item.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CheckListItem } from '@shared/models/stages.model';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FIXED_ROLES } from '@shared/constants';

@Component({
	selector: 'hyr-checklist-item',
	templateUrl: './checklist-item.component.html',
	styleUrls: ['./checklist-item.component.scss'],
})
export class ChecklistItemComponent implements OnInit {
	@Input() item!: CheckListItem;
	formGroup: FormGroup = new FormGroup({});
	inputField!: InputBase;
	constructor(
		private checklistItemService: ChecklistItemService,
		private inputsGeneratorService: InputsGeneratorService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.inputField = this.checklistItemService.getItemInput(this.item);
		this.formGroup = this.inputsGeneratorService.generateFormGroup([this.inputField]);
		if (this.readonlyChecklistItem()) {
			this.formGroup.get(this.inputField.key)?.disable();
		}
	}

	checkboxUpdated(event: any): void {
		// TODO: integrate with BE
		console.log(event);
	}

	readonlyChecklistItem(): boolean {
		// TODO set read only for already submitted items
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

	showUploadFileDialog(): void {
		document.getElementById('dropzoneTemplate')?.click();
	}
}
