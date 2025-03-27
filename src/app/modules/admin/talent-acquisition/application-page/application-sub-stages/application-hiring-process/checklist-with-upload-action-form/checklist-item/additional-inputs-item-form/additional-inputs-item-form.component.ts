import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { ChecklistAction, ChecklistResponse } from '@shared/models/checklist.mode';
import { CheckListItem } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-additional-inputs-checklist-item-form',
	templateUrl: './additional-inputs-item-form.component.html',
	styleUrls: ['./additional-inputs-item-form.component.scss'],
})
export class AdditionalInputsItemFormComponent implements OnInit {
	@Input() formGroup!: FormGroup;
	@Input() editableMode?: boolean;
	@Input() enabledChecklistItem!: boolean;
	@Input() item!: CheckListItem;
	@Input() itemValue?: ChecklistResponse;
	@Input() lastAction?: ChecklistAction;
	maximumNumberOfReferences = 1;
	isFirstLevelInCharge = false;
	isSecondLevelInCharge = false;
	completedForms: boolean[] = [];

	ngOnInit(): void {
		this.completedForms = [];
		this.formGroup.addControl('additional_data', new FormArray([]));
		this.addReferrers({ answer: this.lastAction?.additional_data });
	}

	addReferrers({ answer }: { answer?: unknown[] }): void {
		if (!answer?.length) {
			this.addFormArrayToFormGroup();
		} else {
			answer.forEach(_ => {
				this.addFormArrayToFormGroup();
			});
			this.formGroup.patchValue({ additional_data: this.lastAction?.additional_data });
		}
	}

	addFormArrayToFormGroup() {
		this.inputsFormArray.push(new FormGroup({}));
	}

	removeReferrer({ index }: { index: number }): void {
		this.completedForms.splice(index, 1);
		this.inputsFormArray.removeAt(index);
	}

	get inputsFormArray(): FormArray {
		return this.formGroup.controls.additional_data as FormArray;
	}

	formGroupLevel(index: number): FormGroup {
		return this.inputsFormArray.controls?.[index] as FormGroup;
	}
}
