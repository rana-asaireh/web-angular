import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-org-unit-approvers-form',
	templateUrl: './org-unit-approvers-form.component.html',
	styleUrls: ['./org-unit-approvers-form.component.scss'],
})
export class OrgUnitApproversFormComponent {
	@Input() form: FormGroup = new FormGroup({});
	@Input() enableMultiLevelApprovals = false;
	@Input() multiApproval: DynamicInput | undefined;
	@Input() title = '';
	@Input() formKey = '';

	constructor() {}
}
