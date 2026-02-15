import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { Option } from '@shared/models/dynamic-input.model';
import { ActionCategory } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-edit-approvers-category',
	templateUrl: './edit-approvers-category.component.html',
})
export class EditApproversCategoryComponent implements OnInit {
	@Input() category!: ActionCategory;
	@Input() formGroup!: FormGroup;
	@Input() officerOptions: Option[] = [];
	@Input() customEmailOptions: Option[] = [];

	ngOnInit(): void {
		this.createCheckListFormArray();
	}

	get checkListsFormArray(): FormArray {
		return this.formGroup.get('checkLists') as FormArray;
	}

	getcheckListsFormGroup({ checkListIndex }: { checkListIndex: number }): FormGroup {
		return this.checkListsFormArray.at(checkListIndex) as FormGroup;
	}

	createCheckListFormArray() {
		this.formGroup.addControl(
			'checkLists',
			new FormArray((this.category.check_list || []).map(() => new FormGroup({}))),
		);
	}
}
