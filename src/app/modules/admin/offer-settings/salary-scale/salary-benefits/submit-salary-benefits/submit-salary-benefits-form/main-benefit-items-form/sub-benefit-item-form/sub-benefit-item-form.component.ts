import { Component, Input } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Language } from '@shared/models/language';

@Component({
	selector: 'hyr-sub-benefit-item-form',
	templateUrl: './sub-benefit-item-form.component.html',
	styleUrls: ['./sub-benefit-item-form.component.scss'],
})
export class SubBenefitItemFormComponent {
	constructor(
		private inputsGenerator: InputsGeneratorService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private fb: FormBuilder,
	) {}

	@Input() mainBenefit: FormGroup = new FormGroup({});
	@Input() availableLanguages: Language[] = [];
	namesList!: FormArray;
	subPercentageTotal = 0;
	showSubPercentageTotalWarningMessage = false;
	percentage: InputBase<string> = new TextBox({
		key: 'percentage',
		label: 'settings.offer_settings.percentage',
		type: 'number',
		validation: {
			required: true,
			min: 1,
			max: 100,
		},
	});

	namesListArray(subBenefitIndex: number): FormArray {
		return this.subBenefitFormGroup(subBenefitIndex).get('translations') as FormArray;
	}

	nameGroup(subBenefitIndex: number, index: number): FormGroup {
		const translationFormGroup: FormGroup = this.namesListArray(subBenefitIndex).controls[index] as FormGroup;
		return translationFormGroup.controls[this.availableLanguages[index].abbreviation] as FormGroup;
	}

	getDynamicNameInput(nameIndex: number): InputBase<string> {
		return new TextBox({
			key: 'name',
			label: `settings.offer_settings.name_of_sub_benefit_in_${this.availableLanguages[nameIndex].abbreviation}`,
			placeholder: `settings.offer_settings.name_of_sub_benefit_in_${this.availableLanguages[nameIndex].abbreviation}`,
		});
	}

	get subBenefits(): FormArray {
		return this.mainBenefit.get('subBenefits') as FormArray;
	}

	subBenefitFormGroup(index: number): FormGroup {
		return this.subBenefits.controls[index] as FormGroup;
	}

	addNewSubBenefitForm(): void {
		this.subBenefits.push(
			new FormGroup({
				translations: this.fb.array(
					this.availableLanguages.map((language: Language) => {
						return new FormGroup({
							[language.abbreviation]: new FormGroup({
								name: new FormControl(),
							}),
						});
					}),
				),
				percentage: this.inputsGenerator.generateFormControl(this.percentage),
			}),
		);
	}

	removeSubBenefit(index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.offer_settings.are_you_sure_want_to_delete_this_sub_benefit',
		);

		modal.result.then(result => {
			if (result) {
				this.subBenefits.removeAt(index);
			}
		});
	}

	validateSubPercentageTotal(): void {
		// show warning message if total percentages not equal 100
		this.showSubPercentageTotalWarningMessage = this.subPercentageTotal > 100;
	}

	getSubPercentageTotal(): void {
		this.subPercentageTotal = 0;

		// get percentage inputs total
		this.subBenefits.controls.forEach((weight: any) => {
			if (weight?.controls?.percentage?.value) {
				this.subPercentageTotal += Number(weight?.controls?.percentage?.value);
			}
		});
	}

	percentageUpdated(): void {
		this.getSubPercentageTotal();
		this.validateSubPercentageTotal();
	}
}
