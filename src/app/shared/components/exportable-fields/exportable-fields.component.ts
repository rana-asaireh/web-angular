import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Checkbox } from '../form-inputs/components/checkbox/checkbox';

@Component({
	selector: 'hyr-exportable-fields',
	templateUrl: './exportable-fields.component.html',
	styleUrls: ['./exportable-fields.component.scss'],
})
export class ExportableFieldsComponent {
	@Input() exportableFieldsTitle = '';
	@Input() exportableFieldsFormGroup: FormGroup = new FormGroup({});
	@Input() exportableList?: { label: string; key: string }[];
	@Output() selectAllUpdated = new EventEmitter();
	selectAllExportableFields: DynamicInput = {
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		key: 'exportable_fields_select_all',
		label: 'man_power_plan.select_all',
		value: true,
		config: {
			hideTopLabel: true,
		},
	};
	isLoading = false;

	updateSelectALL({
		event,
	}: {
		event: { control: FormControl; input: Checkbox; targetValue: string };
		input: DynamicInput;
	}): void {
		const valueOfSelectAll = event.control.value;
		const formValue: { [key: string]: boolean } = {};
		Object.keys(this.exportableFieldsFormGroup.controls).forEach(key => {
			formValue[key] = valueOfSelectAll;
		});
		this.exportableFieldsFormGroup.patchValue(formValue);
	}
}
