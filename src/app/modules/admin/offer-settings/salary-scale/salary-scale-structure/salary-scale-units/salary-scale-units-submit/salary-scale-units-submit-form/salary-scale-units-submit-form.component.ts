import { Component, Input, OnChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ScaleLevel } from '@shared/models/salary-scale';

@Component({
	selector: 'hyr-salary-scale-units-submit-form',
	templateUrl: './salary-scale-units-submit-form.component.html',
	styleUrls: ['./salary-scale-units-submit-form.component.scss'],
})
export class SalaryScaleUnitsSubmitFormComponent implements OnChanges {
	@Input() levels: any[] = [];
	@Input() units: any[] = [];
	@Input() selectedUnit: any;
	@Input() formGroup: FormGroup = new FormGroup({});

	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.offer_settings.modal_name_label',
		placeholder: 'settings.offer_settings.modal_name_placeholder',
		validation: {
			required: true,
		},
	});
	levelsInput: InputBase<string> = new Dropdown({
		key: 'level',
		label: 'settings.offer_settings.modal_level_label',
		validation: {
			required: true,
		},
		config: {
			isReadOnly: false,
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnChanges(): void {
		this.levelsInput.options = this.levels?.map((level: ScaleLevel, index: number) => {
			return {
				id: index,
				key: level._id,
				value: level.name,
			};
		});
		this.formGroup.addControl('name', this.inputsGenerator.generateFormControl(this.name));
		this.formGroup.addControl('level', this.inputsGenerator.generateFormControl(this.levelsInput));
		if (this.selectedUnit) {
			setTimeout(() => {
				this.formGroup.patchValue({
					name: this.selectedUnit.name,
					level: this.selectedUnit.level,
				});
			});
		}
	}
}
