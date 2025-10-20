import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { SalaryBenefitsService } from '../../service/salary-benefits.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { SalaryScaleService } from '../../../service/salary-scale.service';
import { Language } from '@shared/models/language';
import { combineLatest } from 'rxjs';
import { BenefitItem } from '@shared/models/job-benefit.model';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { convertNameToVariable } from '@shared/utilities/string';
import { ToastService } from '@shared/services/toast/toast.service';
import { BenefitFormValue } from '@shared/models/benefits.model';
import { TranslateService } from '@ngx-translate/core';
import { INTEGER_WITH_OPTIONAL_MINUS_REGEX, SALARY_TO_BE_OFFERED } from '@shared/constants/general';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { TEXT_BOX_INPUT_TYPE } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-submit-salary-benefits-form',
	templateUrl: './submit-salary-benefits-form.component.html',
	styleUrls: ['./submit-salary-benefits-form.component.scss'],
})
export class SubmitSalaryBenefitsFormComponent implements OnInit {
	constructor(
		private fb: FormBuilder,
		private salaryBenefitsService: SalaryBenefitsService,
		private inputsGenerator: InputsGeneratorService,
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private salaryScaleService: SalaryScaleService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() action = 'create';
	@Input() isLoading = false;
	@Input() benefitId = '';
	activeTab = '';
	salaryScaleLevels: SalaryScaleLevel[] = [];
	benefitDetails!: BenefitItem;
	canCreate = false;
	canUpdate = false;
	atLeastOneUnitRequired = false;
	websiteSettings: WebsiteSettings | undefined;
	percentage: InputBase<string> = new TextBox({
		key: 'percentage',
		label: 'settings.offer_settings.percentage_100',
		placeholder: 'others.enter_v2',
		type: 'number',
		validation: {
			required: true,
			min: 0,
			max: 100,
		},
	});
	amount: InputBase<string> = new TextBox({
		key: 'amount',
		label: 'settings.offer_settings.amount',
		placeholder: 'others.enter_v2',
		type: TEXT_BOX_INPUT_TYPE.TEXT,
		validation: {
			required: true,
		},
		config: {
			pattern: INTEGER_WITH_OPTIONAL_MINUS_REGEX,
			enableKeypressPatternValidation: true,
		},
	});
	formula: InputBase<string> = new TextArea({
		key: 'formula',
		label: 'settings.offer_settings.formula',
		placeholder: 'others.enter_v2',
		type: 'text',
		validation: {
			required: true,
		},
	});
	availableLanguages: Language[] = [];

	ngOnInit(): void {
		this.initRoles();
		if (this.action === 'update' && this.benefitId) {
			combineLatest([
				this.currentUserService.getAvailableLanguages(),
				this.salaryBenefitsService.getSalaryBenefitItem(this.benefitId),
			]).subscribe(([availableLanguages, benefitDetails]) => {
				this.availableLanguages = availableLanguages;
				this.benefitDetails = benefitDetails;
				this.generateUpdateBenefitForm(benefitDetails);
			});
		} else if (this.action === 'create') {
			this.initializeForm();
			this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
			this.getAvailableSystemLanguages();
		}

		this.getSalaryScalesLevels();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_BENEFITS_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_BENEFITS_UPDATE);
	}

	get mainBenefits(): FormArray {
		return this.formGroup.get('mainBenefits') as FormArray;
	}

	initializeForm(): void {
		this.formGroup = this.fb.group({
			mainBenefits: this.fb.array([]),
		});
	}

	getAvailableSystemLanguages(): any {
		this.currentUserService.getAvailableLanguages().subscribe((data: Language[]) => {
			this.availableLanguages = data;
		});
	}

	getSalaryScalesLevels(): void {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(data => {
			this.salaryScaleLevels = data;
		});
	}

	// build and populate update form with data
	generateUpdateBenefitForm(details: any): void {
		this.formGroup = this.fb.group({
			mainBenefits: this.fb.array(
				details.benefits.map((benefit: any, index: number) => {
					if (benefit.details.percentage) {
						return new FormGroup({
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
									value: index + 1,
								}),
							),
							subBenefits: this.fb.array(
								benefit?.sub_benefits?.map(() => {
									return new FormGroup({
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
									});
								}),
							),
						});
					} else if (benefit.details.amount) {
						return new FormGroup({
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
									value: index + 1,
								}),
							),
						});
					} else if (benefit.details.formula) {
						return new FormGroup({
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
									value: index + 1,
								}),
							),
						});
					} else {
						return new FormGroup({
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
									value: index + 1,
								}),
							),
						});
					}
				}),
			),
		});

		this.mainBenefits.patchValue(
			details.benefits.map((benefit: any) => {
				return {
					translations: this.availableLanguages?.map((lang: Language) => {
						return {
							[lang.abbreviation]: benefit?.translations?.[lang.abbreviation],
						};
					}),
					percentage: benefit.details.percentage,
					amount: +benefit.details.amount,
					formula: benefit.details.formula,
					subBenefits: benefit?.sub_benefits?.map((subBenefit: any) => {
						return {
							name: subBenefit.name,
							translations: this.availableLanguages?.map((lang: Language) => {
								return {
									[lang.abbreviation]: subBenefit?.translations?.[lang.abbreviation],
								};
							}),
							percentage: subBenefit.percentage,
						};
					}),
				};
			}),
		);
	}

	getBenefitDetails(benefitId: string): void {
		this.salaryBenefitsService.getSalaryBenefitItem(benefitId).subscribe((data: any) => {
			this.benefitDetails = data;
		});
	}

	onSubmit($event: { benefitsToShow: { [key: string]: FormGroup[] } }): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (this.formGroup.valid && this.validateVariables()) {
			this.formSubmitted.emit(this.formGroup.value);
		} else {
			const errorMessages: string[] = [];
			Object.entries($event.benefitsToShow).forEach(([key, value]) => {
				const benefitStatus = value.every(formGroup => {
					return !!formGroup.valid;
				});
				if (!benefitStatus) {
					errorMessages.push(key);
				}
			});
			errorMessages.slice(0, 3).forEach(type => {
				this.toastService.show(
					this.translateService.instant('validation.please_check_section_fields_value', {
						section: this.translateService.instant('settings.offer_settings.' + type),
					}),
					{ classname: 'bg-danger text-light' },
				);
			});
		}
	}

	validateVariables(): boolean {
		const errors: string[] = [];
		const mainBenefits = this.formGroup.value.mainBenefits;
		const allowedVariables: string[] = [];
		mainBenefits
			.filter((benefit: BenefitFormValue) => benefit.amount || benefit.percentage || benefit.formula)
			.forEach((benefit: BenefitFormValue) => {
				allowedVariables.push(
					convertNameToVariable(benefit.translations[1].EN.name || benefit.translations[0].AR.name),
				);
				if (benefit.subBenefits?.length) {
					benefit.subBenefits.forEach((subBenefit: BenefitFormValue) => {
						allowedVariables.push(
							convertNameToVariable(
								subBenefit.translations[1].EN.name || subBenefit.translations[0].AR.name,
							),
						);
					});
				}
			});
		allowedVariables.push('${' + SALARY_TO_BE_OFFERED + '}');
		if (new Set(allowedVariables).size !== allowedVariables.length) {
			this.toastService.show(this.translateService.instant('settings.offer_settings.duplicate_benefits'), {
				classname: 'bg-danger text-light',
			});
			return false;
		}

		// This variable was added because TS throws an error when using method .matchAll
		const matchAll = 'matchAll';
		mainBenefits.forEach((benefit: BenefitFormValue) => {
			if (benefit.formula) {
				const currentBenefitVariable = convertNameToVariable(
					benefit.translations[1].EN.name || benefit.translations[0].AR.name,
				);
				if (benefit.formula.includes(currentBenefitVariable)) {
					errors.push(
						this.translateService.instant('settings.offer_settings.you_cant_use_your_own_variable'),
					);
				} else {
					for (const variable of benefit.formula[matchAll]('\\${[a-zأ-ي0-9_]+}')) {
						if (allowedVariables.indexOf(variable[0]) === -1) {
							errors.push(
								this.translateService.instant('settings.offer_settings.variable_cant_be_found', {
									variableName: variable[0],
								}),
							);
						}
					}

					// Validate that there is no numbers before and after the variable
					// like 1${var_1} or ${var_2}0
					if (benefit.formula?.match('[0-9]+\\$') || benefit.formula?.match('}[0-9]+')) {
						errors.push(this.translateService.instant('settings.offer_settings.invalid_variables'));
					}
				}
			}
		});

		if (errors.length) {
			this.toastService.show(errors.join(', '), {
				classname: 'bg-danger text-light',
			});
		}
		return !errors.length;
	}
}
