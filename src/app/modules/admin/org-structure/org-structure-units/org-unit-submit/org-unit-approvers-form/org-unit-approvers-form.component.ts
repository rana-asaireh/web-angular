import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { MultiLevelApprovers } from '@shared/models/org-structure';
import { OrgStructureApproversComponent } from '../../org-structure-approvers/org-structure-approvers.component';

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
	@Input() dropdownTitle = '';
	@Input() formKey = '';
	@ViewChild(OrgStructureApproversComponent) orgStructureApproversComponent!: OrgStructureApproversComponent;
	multiApproval?: DynamicInput;

	ngOnInit(): void {
		this.form.addControl(
			this.formKey,
			new FormGroup({
				multi_level: new FormControl( // need always to create multi_level control,
					// because need to store it in backend even when the Multi Level Approval feature is disabled
					this.enableMultiLevelApprovals ? !!this.approversObject?.multi_level : false,
				),
			}),
		);
		this.initializeMultiLevelCheckbox({ value: this.approversObject?.multi_level });
	}

	initializeMultiLevelCheckbox({ value }: { value?: boolean }): void {
		this.multiApproval = {
			value,
			key: 'multi_level',
			label: 'man_power_plan.multi_approval',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: {
				isSwitch: true,
				hideTopLabel: true,
			},
		};
	}

	get formControl(): FormGroup {
		return this.form?.controls?.[this.formKey] as FormGroup;
	}
}
