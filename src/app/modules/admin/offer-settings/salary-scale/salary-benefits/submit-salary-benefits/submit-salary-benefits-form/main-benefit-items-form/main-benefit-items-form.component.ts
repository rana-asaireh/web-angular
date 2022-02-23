import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { SALARY_BENEFITS_TYPES } from '@shared/constants';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { BenefitTypeModalComponent } from './benefit-type-modal/benefit-type-modal.component';
import { Language } from '@shared/models/language';

@Component({
	selector: 'hyr-main-benefit-items-form',
	templateUrl: './main-benefit-items-form.component.html',
	styleUrls: ['./main-benefit-items-form.component.scss'],
})
export class MainBenefitItemsFormComponent implements OnInit {
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		public modalService: NgbModal,
		public translateService: TranslateService,
	) {}

	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() amount!: InputBase;
	@Input() percentage!: InputBase;
	@Input() availableLanguages: Language[] = [];
	benefitTypeModalReference: NgbModalRef | null = null;
	percentageTotal = 0;
	showPercentageTotalWarningMessage = false;
	SALARY_BENEFITS_TYPES = SALARY_BENEFITS_TYPES;
	benefitTypesArray = Object.keys(SALARY_BENEFITS_TYPES);
	activeTab = '';
	benefitsToShow: any = {
		free_text: [],
		amount: [],
		percentage: [],
	};
	noBenefitsIcon = {
		size: 'fs-40',
		name: 'request_quote',
	};

	ngOnInit(): void {
		this.activeTab = SALARY_BENEFITS_TYPES.FREE_TEXT;
		this.getBenefitsList(this.activeTab);
	}

	get mainBenefits(): FormArray {
		return this.formGroup.get('mainBenefits') as FormArray;
	}

	benefitsToShowFormGroup(index: number, type: string): FormGroup {
		return this.benefitsToShow[type][index] as FormGroup;
	}

	getBenefitsList(type: string): void {
		switch (type) {
			case this.SALARY_BENEFITS_TYPES.FREE_TEXT:
				this.getFreeTextBenefits();
				break;
			case this.SALARY_BENEFITS_TYPES.AMOUNT:
				this.getAmountBenefits();
				break;
			case this.SALARY_BENEFITS_TYPES.PERCENTAGE:
				this.getPercentageBenefits();
				break;
		}
	}

	getFreeTextBenefits(): any {
		this.benefitsToShow.free_text = this.mainBenefits?.controls.filter((benefit: any) => {
			return !benefit.controls.amount && !benefit.controls.percentage;
		});
	}

	getAmountBenefits(): any {
		this.benefitsToShow.amount = this.mainBenefits.controls.filter((benefit: any) => {
			return benefit.controls.amount;
		});
	}

	getPercentageBenefits(): any {
		this.benefitsToShow.percentage = this.mainBenefits.controls.filter((benefit: any) => {
			return benefit.controls.percentage;
		});
	}

	addNewBenefitForm(benefitType: string): void {
		switch (benefitType) {
			case this.SALARY_BENEFITS_TYPES.FREE_TEXT:
				this.mainBenefits.push(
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
						index: this.inputsGenerator.generateFormControl(
							new TextBox({
								key: 'index',
								label: '',
								value: this.mainBenefits.length + 1,
							}),
						),
					}),
				);
				this.activeTab = this.SALARY_BENEFITS_TYPES.FREE_TEXT;
				this.getFreeTextBenefits();
				break;
			case this.SALARY_BENEFITS_TYPES.AMOUNT:
				this.mainBenefits.push(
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
						amount: this.inputsGenerator.generateFormControl(this.amount),
						index: this.inputsGenerator.generateFormControl(
							new TextBox({
								key: 'index',
								label: '',
								value: this.mainBenefits.length + 1,
							}),
						),
					}),
				);
				this.activeTab = this.SALARY_BENEFITS_TYPES.AMOUNT;
				this.getAmountBenefits();
				break;
			case this.SALARY_BENEFITS_TYPES.PERCENTAGE:
				this.activeTab = this.SALARY_BENEFITS_TYPES.PERCENTAGE;
				this.mainBenefits.push(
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
						index: this.inputsGenerator.generateFormControl(
							new TextBox({
								key: 'index',
								label: '',
								value: this.mainBenefits.length + 1,
							}),
						),
						subBenefits: this.fb.array([]),
					}),
				);
				this.getPercentageBenefits();
				break;
		}
	}

	removeMainBenefit(index: number, benefitTypeTab: string): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.offer_settings.are_you_sure_want_to_delete_this_main_benefit',
		);

		// get index of benefit to be deleted from main benefit
		const indexOfItemToDelete = this.mainBenefits.controls.findIndex((mainBenefit: any) => {
			// will get the index of its position on main benefit array
			return mainBenefit.value.index === index;
		});

		modal.result.then(result => {
			if (result) {
				this.mainBenefits.removeAt(indexOfItemToDelete);
				this.getBenefitsList(SALARY_BENEFITS_TYPES[benefitTypeTab]);
			}
		});
	}

	showSelectBenefitType(): void {
		this.benefitTypeModalReference = this.modalService.open(BenefitTypeModalComponent, {
			size: 'md',
			centered: true,
		});

		this.benefitTypeModalReference.result.then((value: any) => {
			this.addNewBenefitForm(value.benefitTypes);
		});
	}

	validatePercentageTotal(): void {
		// show warning message if total percentages not equal 100
		this.showPercentageTotalWarningMessage = this.percentageTotal !== 100;
	}

	getPercentageTotal(): void {
		this.percentageTotal = 0;

		// get percentage inputs total
		this.mainBenefits.controls.forEach((weight: any) => {
			if (weight?.controls?.percentage?.value) {
				this.percentageTotal += Number(weight?.controls?.percentage?.value);
			}
		});
	}

	percentageUpdated(): void {
		this.getPercentageTotal();
		this.validatePercentageTotal();
	}
}
