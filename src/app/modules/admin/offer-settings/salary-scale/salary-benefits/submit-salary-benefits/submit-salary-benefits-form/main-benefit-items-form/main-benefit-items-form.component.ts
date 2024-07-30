import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { BenefitTypeModalComponent } from './benefit-type-modal/benefit-type-modal.component';
import { Language } from '@shared/models/language';
import { convertNameToVariable } from '@shared/utilities/string';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { BenefitFormValue } from '@shared/models/benefits.model';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { ADMIN_ROLES } from '@shared/constants/roles';
import {
	DEBOUNCE_TIME,
	SALARY_BENEFITS_TYPES,
	SALARY_TO_BE_OFFERED,
	SALARY_TO_BE_OFFERED_VARIABLE,
} from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';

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
		private currentUserService: CurrentUserService,
	) {}

	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() amount!: InputBase;
	@Input() percentage!: InputBase;
	@Input() formula!: InputBase;
	@Input() availableLanguages: Language[] = [];
	@Input() isLoading = false;
	@Input() action = '';
	@Output() submitButtonClicked = new EventEmitter();
	benefitTypeModalReference: NgbModalRef | null = null;
	percentageTotal = 0;
	showPercentageTotalWarningMessage = false;
	SALARY_BENEFITS_TYPES = SALARY_BENEFITS_TYPES;
	SALARY_TO_BE_OFFERED = SALARY_TO_BE_OFFERED;
	SALARY_TO_BE_OFFERED_VARIABLE = SALARY_TO_BE_OFFERED_VARIABLE;

	benefitTypesArray: string[] = [];
	activeTab = '';
	benefitsToShow: any = {
		free_text: [],
		amount: [],
		percentage: [],
		combined: [],
	};
	noBenefitsIcon = {
		size: 'fs-40',
		name: 'request_quote',
	};
	lang!: string;
	benefitVariables: { name: string; variable: string }[] = [];
	nameChanged: Subject<void> = new Subject<void>();
	canCreate?: boolean = false;
	canUpdate?: boolean = false;

	ngOnInit(): void {
		this.activeTab = SALARY_BENEFITS_TYPES.FREE_TEXT;
		this.benefitTypesArray = Object.keys(SALARY_BENEFITS_TYPES).filter((type: string) => {
			return (
				type.toLowerCase() !== SALARY_BENEFITS_TYPES.COMBINED ||
				this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_BENEFITS_COMBINED)
			);
		});
		this.getBenefitsList(this.activeTab);
		this.lang = this.currentUserService.getCurrentLanguage();
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_BENEFITS_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_BENEFITS_UPDATE);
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
			case this.SALARY_BENEFITS_TYPES.COMBINED:
				this.getCombinedBenefits();
				break;
		}
		this.activeTab = type;
	}

	getFreeTextBenefits(): any {
		this.benefitsToShow.free_text = this.mainBenefits?.controls.filter((benefit: any) => {
			return !benefit.controls.amount && !benefit.controls.percentage && !benefit.controls.formula;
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

	getCombinedBenefits(): void {
		this.benefitsToShow.combined = this.mainBenefits.controls.filter((benefit: AbstractControl) => {
			return (benefit as FormGroup).controls.formula;
		});
		this.getBenefitVariables();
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
										name: new FormControl(undefined, Validators.required),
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
										name: new FormControl(undefined, Validators.required),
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
										name: new FormControl(undefined, Validators.required),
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
			case this.SALARY_BENEFITS_TYPES.COMBINED:
				this.activeTab = this.SALARY_BENEFITS_TYPES.COMBINED;
				this.mainBenefits.push(
					new FormGroup({
						translations: this.fb.array(
							this.availableLanguages.map((language: Language) => {
								return new FormGroup({
									[language.abbreviation]: new FormGroup({
										name: new FormControl(undefined, Validators.required),
									}),
								});
							}),
						),
						formula: this.inputsGenerator.generateFormControl(this.formula),
						index: this.inputsGenerator.generateFormControl(
							new TextBox({
								key: 'index',
								label: '',
								value: this.mainBenefits.length + 1,
							}),
						),
					}),
				);
				this.getCombinedBenefits();
				break;
		}
	}

	removeMainBenefit(index: number, benefitTypeTab: string): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.offer_settings.are_you_sure_want_to_delete_this_main_benefit',
		);
		modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');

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

	nameUpdated(): void {
		if (!this.nameChanged.observers.length) {
			this.nameChanged.pipe(debounceTime(DEBOUNCE_TIME)).subscribe(() => {
				this.getBenefitVariables();
			});
		}
		this.nameChanged.next();
	}

	getBenefitVariables(): void {
		this.benefitVariables = [];
		this.mainBenefits.value
			.filter((benefit: BenefitFormValue) => benefit.amount || benefit.percentage || benefit.formula)
			.forEach((benefit: BenefitFormValue) => {
				this.benefitVariables.push({
					name:
						this.lang === LANGUAGE.EN
							? benefit.translations[1].EN.name || benefit.translations[0].AR.name
							: benefit.translations[0].AR.name || benefit.translations[0].EN.name,
					variable: convertNameToVariable(benefit.translations[1].EN.name || benefit.translations[0].AR.name),
				});
				if (benefit.subBenefits?.length) {
					benefit.subBenefits.forEach((subBenefit: BenefitFormValue) => {
						this.benefitVariables.push({
							name:
								this.lang === LANGUAGE.EN
									? subBenefit.translations[1].EN.name || subBenefit.translations[0].AR.name
									: subBenefit.translations[0].AR.name || subBenefit.translations[1].EN.name,
							variable: convertNameToVariable(
								subBenefit.translations[1].EN.name || subBenefit.translations[0].AR.name,
							),
						});
					});
				}
			});
	}
}
