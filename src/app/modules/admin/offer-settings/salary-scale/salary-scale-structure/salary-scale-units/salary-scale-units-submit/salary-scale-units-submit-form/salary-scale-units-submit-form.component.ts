import { Component, Input, OnChanges } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ScaleLevel } from '@shared/models/salary-scale';
import { Language } from '@shared/models/language';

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
	@Input() availableLanguages: Language[] = [];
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

	constructor(private inputsGenerator: InputsGeneratorService, private fb: FormBuilder) {}

	ngOnChanges(): void {
		this.formGroup.addControl(
			'translations',
			this.fb.array(
				this.availableLanguages.map((language: Language) => {
					return new FormGroup({
						[language.abbreviation]: new FormGroup({
							name: new FormControl(),
						}),
					});
				}),
			),
		);
		this.levelsInput.value = this.selectedUnit?.level;
		this.levelsInput.options = this.levels?.map((level: ScaleLevel, index: number) => {
			return {
				id: index,
				key: level._id,
				value: level.name,
			};
		});
		this.formGroup.addControl('level', this.inputsGenerator.generateFormControl(this.levelsInput));
		if (this.selectedUnit) {
			this.formGroup.patchValue({
				translations: this.availableLanguages?.map((lang: Language) => {
					return {
						[lang.abbreviation]: this.selectedUnit?.translations?.[lang.abbreviation],
					};
				}),
				level: this.selectedUnit.level,
			});
		}
	}

	nameGroup(index: number): FormGroup {
		const translationFormArray: FormArray = this.formGroup.get('translations') as FormArray;
		const translationFormGroup: FormGroup = translationFormArray?.controls[index] as FormGroup;
		return translationFormGroup.controls[this.availableLanguages[index].abbreviation] as FormGroup;
	}

	getDynamicNameInput(nameIndex: number): InputBase<string> {
		return new TextBox({
			key: 'name',
			label: `settings.org_structure.unit_name_in_${this.availableLanguages[nameIndex].abbreviation}`,
			placeholder: `settings.org_structure.unit_name_in_${this.availableLanguages[nameIndex].abbreviation}`,
		});
	}
}
