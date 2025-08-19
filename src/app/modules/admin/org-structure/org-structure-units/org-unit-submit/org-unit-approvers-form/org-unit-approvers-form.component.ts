import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { MultiLevelApprovers } from '@shared/models/org-structure';

@Component({
	selector: 'hyr-org-unit-approvers-form',
	templateUrl: './org-unit-approvers-form.component.html',
	styleUrls: ['./org-unit-approvers-form.component.scss'],
})
export class OrgUnitApproversFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() enableMultiLevelApprovals = false;
	@Input() adminsOptionsList!: Option[];
	@Input() approversObject?: MultiLevelApprovers;
	@Input() title = '';
	@Input() formKey = '';

	multiApproval: DynamicInput = {
		key: 'multi_level',
		label: 'man_power_plan.multi_approval',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			isSwitch: true,
			hideTopLabel: true,
		},
	};

	constructor() {}

	ngOnInit(): void {
		this.form.addControl(
			this.formKey,
			new FormGroup({ mutli_level: new FormControl(!!this.approversObject?.multi_level) }),
		);
	}

	get formControl(): FormGroup {
		return this.form?.controls?.[this.formKey] as FormGroup;
	}
}
