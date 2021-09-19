import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { AbstractControl, FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { SalaryBenefitsService } from '../../service/salary-benefits.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { ADMIN_ROLES } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { BenefitItem } from '@shared/models/job-benefit.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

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
	) {}

	formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() action = 'create';
	@Input() isLoading = false;
	@Input() benefitId = '';
	benefitDetails!: BenefitItem;
	canCreate = false;
	canUpdate = false;
	atLeastOneUnitRequired = false;
	websiteSettings: WebsiteSettings | undefined;
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.offer_settings.name_of_benefit',
		validation: {
			required: true,
		},
	});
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
			min: 0,
		},
	});

	ngOnInit(): void {
		this.initRoles();

		if (this.action === 'update' && this.benefitId) {
			this.getBenefitDetails(this.benefitId);
		} else {
			this.initializeForm();
			this.getWebsiteSettings();
		}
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
			salaryScaleLevels: this.fb.array([]),
			mainBenefits: this.fb.array([]),
		});
	}

	// build and populate update form with data
	generateUpdateBenefitForm(details: any): void {
		this.formGroup = this.fb.group({
			salaryScaleLevels: this.fb.array([]),
			mainBenefits: this.fb.array(
				details.benefits.map((benefit: any, index: number) => {
					if (benefit.details.percentage) {
						return new FormGroup({
							name: this.inputsGenerator.generateFormControl(this.name),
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
										name: this.inputsGenerator.generateFormControl(this.name),
										percentage: this.inputsGenerator.generateFormControl(this.percentage),
									});
								}),
							),
						});
					} else if (benefit.details.amount) {
						return new FormGroup({
							name: this.inputsGenerator.generateFormControl(this.name),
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
							name: this.inputsGenerator.generateFormControl(this.name),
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
					name: benefit.name,
					percentage: benefit.details.percentage,
					amount: benefit.details.amount,
					subBenefits: benefit?.sub_benefits?.map((subBenefit: any) => {
						return {
							name: subBenefit.name,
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
			this.generateUpdateBenefitForm(data);
		});
	}

	get salaryScaleLevels(): FormArray {
		return this.formGroup.get('salaryScaleLevels') as FormArray;
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();

		// check if at least one unit is selected
		this.atLeastOneUnitRequired = false;
		const oneLevelRequired = this.salaryScaleLevels.controls.find((level: AbstractControl) => {
			return level.value.name;
		});

		// show error if no level selected
		if (!oneLevelRequired) {
			this.atLeastOneUnitRequired = true;
		}

		this.formSubmitted.emit(this.formGroup.value);
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}
}
