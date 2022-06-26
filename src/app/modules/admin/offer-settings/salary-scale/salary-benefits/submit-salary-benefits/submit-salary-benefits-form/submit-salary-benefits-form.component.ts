import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { SalaryBenefitsService } from '../../service/salary-benefits.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { ADMIN_ROLES } from '@shared/constants/roles.ts';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ScaleLevel } from '@shared/models/salary-scale';
import { SalaryScaleService } from '../../../service/salary-scale.service';
import { Language } from '@shared/models/language';
import { combineLatest } from 'rxjs';
import { BenefitItem } from '@shared/models/job-benefit.model';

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
	) {}

	formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() action = 'create';
	@Input() isLoading = false;
	@Input() benefitId = '';
	salaryScaleLevels: ScaleLevel[] = [];
	benefitDetails!: BenefitItem;
	canCreate = false;
	canUpdate = false;
	atLeastOneUnitRequired = false;
	websiteSettings: WebsiteSettings | undefined;
	percentage: InputBase<string> = new TextBox({
		key: 'percentage',
		label: 'settings.offer_settings.percentage_100',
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
		type: 'number',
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
			this.getWebsiteSettings();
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
														name: new FormControl(),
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
											name: new FormControl(),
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

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		this.formSubmitted.emit(this.formGroup.value);
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}
}
