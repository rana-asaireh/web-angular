import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { SalaryBenefitsService } from '../../service/salary-benefits.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { ADMIN_ROLES } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { BenefitItem } from '@shared/models/job-benefit.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ScaleLevel } from '@shared/models/salary-scale';
import { SalaryScaleService } from '../../../service/salary-scale.service';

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
					amount: +benefit.details.amount,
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
