import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Language } from '@shared/models/language';

@Component({
	selector: 'hyr-main-benefit-item-form',
	templateUrl: './main-benefit-item-form.component.html',
	styleUrls: ['./main-benefit-item-form.component.scss'],
})
export class MainBenefitItemFormComponent implements OnChanges {
	constructor() {}
	@Input() formGroup: FormGroup = new FormGroup({});
	@Output() removeMainBenefit = new EventEmitter();
	@Output() showSelectBenefitType = new EventEmitter();
	@Output() percentageUpdated = new EventEmitter();
	@Output() nameUpdated = new EventEmitter();
	@Input() benefitsToShow: FormArray = new FormArray([]);
	@Input() mainBenefits: FormArray = new FormArray([]);
	@Input() mainBenefitFormGroup: FormGroup = new FormGroup({});
	@Input() availableLanguages: Language[] = [];
	@Input() amount!: InputBase;
	@Input() percentage!: InputBase;
	@Input() formula!: InputBase;
	namesList!: FormArray;

	ngOnChanges(): void {
		this.namesList = this.mainBenefitFormGroup.get('translations') as FormArray;
	}

	nameGroup(index: number): FormGroup {
		const translationFormGroup: FormGroup = this.namesList.controls[index] as FormGroup;
		return translationFormGroup.controls[this.availableLanguages[index].abbreviation] as FormGroup;
	}

	getDynamicNameInput(nameIndex: number): InputBase<string> {
		return new TextBox({
			key: 'name',
			label: `settings.offer_settings.names_of_benefit_in_${this.availableLanguages[nameIndex].abbreviation}`,
			placeholder: `settings.offer_settings.names_of_benefit_in_${this.availableLanguages[nameIndex].abbreviation}`,
			validation: {
				required: true,
			},
		});
	}
}
