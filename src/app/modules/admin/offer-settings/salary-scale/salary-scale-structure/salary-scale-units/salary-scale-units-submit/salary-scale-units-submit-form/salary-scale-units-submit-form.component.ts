import { ChangeDetectorRef, Component, Input, OnChanges } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ScaleLevel, ScaleUnit } from '@shared/models/salary-scale';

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
	parentInput: InputBase<string> = new Dropdown({
		key: 'parent',
		label: 'settings.offer_settings.modal_parent_label',
		validation: {
			required: false,
		},
		config: {
			isReadOnly: true,
		},
	});
	constructor(private inputsGenerator: InputsGeneratorService, private ref: ChangeDetectorRef) {}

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
		this.formGroup.addControl('parent', this.inputsGenerator.generateFormControl(this.parentInput));
		if (this.selectedUnit) {
			this.ref.detectChanges();
			// set parent units as select options
			this.parentInput.options = this.units
				?.filter((unit: ScaleUnit) => {
					if (unit && unit.level && unit.level.order) {
						return unit.level.order === this.selectedUnit.level.order - 1;
					} else {
						return false;
					}
				})
				.map((unit: ScaleUnit, index: number) => {
					return {
						id: index,
						key: unit._id,
						value: unit.name,
					};
				});
			if (this.selectedUnit.parent) {
				if (this.parentInput.config) {
					this.parentInput.config.isReadOnly = false;
				}
			}

			this.formGroup.patchValue({
				name: this.selectedUnit.name,
				parent: this.selectedUnit?.parent || null,
				level: this.selectedUnit.level._id,
			});
		}
	}
	changed(event: any): void {
		const selectedLevel: ScaleLevel = this.levels?.find((level: ScaleLevel) => event.id === level._id);
		const units = this.units
			?.filter((unit: ScaleUnit) => {
				// fetch units from a higher level so they could become parents
				if (unit && unit.level && unit.level.order && selectedLevel && selectedLevel.order) {
					if (this.selectedUnit && this.selectedUnit._id === unit._id) {
						return false;
					}
					if (this.selectedUnit && this.selectedUnit._id === unit.parent) {
						return false;
					}
					return unit.level.order === selectedLevel.order - 1;
				} else {
					return false;
				}
			})
			.map((unit: ScaleUnit, index: number) => {
				// generate dropdown options from the units list
				return {
					id: index,
					key: unit._id,
					value: unit.name,
				};
			});
		if (selectedLevel && selectedLevel.order > 1) {
			this.formGroup?.get('parent')?.setValidators([Validators.required]);
			if (this.parentInput.config) {
				this.parentInput.config.isReadOnly = false;
			}
		} else {
			this.formGroup?.get('parent')?.clearValidators();
			if (this.parentInput.config) {
				this.parentInput.config.isReadOnly = true;
			}
		}
		this.formGroup?.get('parent')?.patchValue(null);

		this.parentInput.options = units;
		if (this.parentInput.validation && this.parentInput.validation.required) {
			this.parentInput.validation.required = !!units?.length;
		}
	}
}
