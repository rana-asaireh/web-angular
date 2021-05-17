import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { SALARY_BENEFITS_TYPES } from '@shared/constants';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';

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

	@ViewChild('selectBenefitTypeModal') selectBenefitTypeModal: any;
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() name!: InputBase;
	@Input() amount!: InputBase;
	@Input() percentage!: InputBase;
	percentageTotal = 0;
	showPercentageTotalWarningMessage = false;
	salaryBenefitsTypes = SALARY_BENEFITS_TYPES;
	activeTab = '';
	benefitTypesArray = Object.keys(SALARY_BENEFITS_TYPES);

	benefitsToShow: any = {
		free_text: [],
		amount: [],
		percentage: [],
	};

	ngOnInit(): void {
		this.activeTab = SALARY_BENEFITS_TYPES.FREE_TEXT;
		this.getBenefitsList(this.activeTab);
	}

	get mainBenefits(): FormArray {
		return this.formGroup.get('mainBenefits') as FormArray;
	}

	// mainBenefitFormGroup(index: number): FormGroup {
	//     return this.mainBenefits.controls[index] as FormGroup;
	// }

	benefitsToShowFormGroup(index: number, type: string): FormGroup {
		return this.benefitsToShow[type][index] as FormGroup;
	}

	getBenefitsList(type: string): void {
		switch (type) {
			case this.salaryBenefitsTypes.FREE_TEXT:
				this.getFreeTextBenefits();
				break;
			case this.salaryBenefitsTypes.AMOUNT:
				this.getAmountBenefits();
				break;
			case this.salaryBenefitsTypes.PERCENTAGE:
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
	//
	getPercentageBenefits(): any {
		this.benefitsToShow.percentage = this.mainBenefits.controls.filter((benefit: any) => {
			return benefit.controls.percentage;
		});
	}

	addNewBenefitForm(benefitType: string): void {
		switch (benefitType) {
			case this.salaryBenefitsTypes.FREE_TEXT:
				this.mainBenefits.push(
					new FormGroup({
						name: this.inputsGenerator.generateFormControl(this.name),
						index: this.inputsGenerator.generateFormControl(
							new TextBox({
								key: 'index',
								label: '',
								value: this.mainBenefits.length,
							}),
						),
					}),
				);
				this.activeTab = this.salaryBenefitsTypes.FREE_TEXT;
				this.getFreeTextBenefits();
				break;
			case this.salaryBenefitsTypes.AMOUNT:
				this.mainBenefits.push(
					new FormGroup({
						name: this.inputsGenerator.generateFormControl(this.name),
						amount: this.inputsGenerator.generateFormControl(this.amount),
						index: this.inputsGenerator.generateFormControl(
							new TextBox({
								key: 'index',
								label: '',
								value: this.mainBenefits.length,
							}),
						),
					}),
				);
				this.activeTab = this.salaryBenefitsTypes.AMOUNT;
				this.getAmountBenefits();
				break;
			case this.salaryBenefitsTypes.PERCENTAGE:
				this.activeTab = this.salaryBenefitsTypes.PERCENTAGE;
				this.mainBenefits.push(
					new FormGroup({
						name: this.inputsGenerator.generateFormControl(this.name),
						percentage: this.inputsGenerator.generateFormControl(this.percentage),
						index: this.inputsGenerator.generateFormControl(
							new TextBox({
								key: 'index',
								label: '',
								value: this.mainBenefits.length,
							}),
						),
						subBenefits: this.fb.array([]),
					}),
				);
				this.getPercentageBenefits();
				break;
		}
		this.closeModal();
	}

	removeMainBenefit(index: number, benefitTypeTab: string): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.offer_settings.are_you_sure_want_to_delete_this_main_benefit',
		);

		modal.result
			.then(result => {
				if (result) {
					// reflect the removed item on main benefit group
					this.mainBenefits.removeAt(
						this.benefitsToShow[this.salaryBenefitsTypes[benefitTypeTab]][index].controls.index.value - 1,
					);

					// remove the item from the show benefits list
					this.benefitsToShow[this.salaryBenefitsTypes[benefitTypeTab]].splice(index);
				}
			})
			.catch(() => {})
			.finally();
	}

	showSelectBenefitType(): void {
		this.modalService.open(this.selectBenefitTypeModal, { centered: true }).result.then(
			() => {},
			() => {},
		);
	}

	addNewBenefit($event: any): void {
		this.addNewBenefitForm($event.benefitTypes);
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

	closeModal(): void {
		// TODO:: SHOULD REFACTOR THIS
		this.modalService.dismissAll();
	}
}
