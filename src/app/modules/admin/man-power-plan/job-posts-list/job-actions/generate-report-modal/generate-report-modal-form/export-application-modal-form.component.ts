import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { isNotNullable } from '@shared/utilities/object';

@Component({
	selector: 'hyr-generate-report-modal-form',
	templateUrl: './export-application-modal-form.component.html',
	styleUrls: ['./export-application-modal-form.component.scss'],
})
export class ExportApplicationModalFormComponent implements OnInit {
	@Input() formGroup!: FormGroup;
	@Input() dataInfo?: { label: string; key: string };
	@Input() selectedByDefault = false;
	schema?: DynamicInput;
	constructor() {}

	ngOnInit(): void {
		if (this.dataInfo && isNotNullable(this.selectedByDefault)) {
			this.schema = this.generateSchema({ ...this.dataInfo, selectedByDefault: this.selectedByDefault });
		}
	}

	generateSchema({
		label,
		key,
		selectedByDefault,
	}: {
		label: string;
		key: string;
		selectedByDefault: boolean;
	}): DynamicInput {
		return {
			key,
			label,
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			value: selectedByDefault,
			config: {
				hideTopLabel: true,
			},
		};
	}
}
