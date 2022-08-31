import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { CompleteRegistrationFormService } from '../../services/complete-registration-form.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { ListService } from '../../../../admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { List } from '@shared/models/dropdown-values.model';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-professional-experience-form',
	templateUrl: './professional-experience-form.component.html',
	styleUrls: ['./professional-experience-form.component.scss'],
})
export class ProfessionalExperienceFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() fields: any;
	@Input() sectionFormData: any;
	@Input() websiteSettings!: WebsiteSettings;
	fieldsList = [];
	professionalExperiencesValue: any;
	priorExperience: InputBase<string | boolean> = new Radio({
		key: 'prior_work_experience',
		value: false,
		label: 'job_seeker.',
		config: {
			hideTopLabel: true,
			values: [
				{ value: true, label: 'yes' },
				{ value: false, label: 'no' },
			],
		},
		validation: {
			required: true,
		},
	});
	sector: InputBase<string> = new Dropdown({
		key: 'sector_experience',
		value: '',
		label: 'job_seeker.sector_experience',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	functionalArea: InputBase<string> = new Dropdown({
		key: 'functional_area',
		value: '',
		label: 'job_seeker.functional_area',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	experienceLevel: InputBase<string> = new Dropdown({
		key: 'experience_level',
		value: '',
		label: 'job_seeker.experience_level',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	jobByTitle: InputBase<string> = new TextBox({
		key: 'job_by_title',
		value: '',
		label: 'job_seeker.job_by_title',
		placeholder: 'job_seeker.enter_job_title',
		validation: {
			required: true,
		},
	});
	yearOfExperience: InputBase<string> = new TextBox({
		key: 'years_of_experience',
		type: 'number',
		label: 'job_seeker.year_of_experience',
		placeholder: 'job_seeker.please_enter_your_total_years_of_experience',
		validation: {
			required: true,
			min: 0,
		},
	});
	lastMonthSalary: InputBase<string> = new TextBox({
		key: 'last_month_salary',
		type: 'number',
		label: 'job_seeker.last_month_salary',
		placeholder: 'job_seeker.last_month_salary',
		validation: {
			required: true,
			min: 0,
		},
	});
	expectedMonthlySalary: InputBase<string> = new TextBox({
		key: 'expected_monthly_salary',
		type: 'number',
		label: 'job_seeker.expected_monthly_salary',
		placeholder: 'job_seeker.expected_monthly_salary',
		validation: {
			required: true,
			min: 0,
		},
	});
	noticePeriod: InputBase<string> = new Dropdown({
		key: 'notice_period',
		value: '',
		label: 'job_seeker.notice_period',
		placeholder: 'job_seeker.notice_period',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	preferredCurrency: DynamicInput = {
		key: 'preferred_currency',
		label: 'job_seeker.preferred_currency',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.CURRENCIES,
		validations: {
			exists: true,
		},
	};
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private ref: ChangeDetectorRef,
		private completeRegistrationFormService: CompleteRegistrationFormService,
		private listService: ListService,
	) {}

	ngOnInit(): void {
		this.initializeForm();
		this.getSectorsList();
		this.getExperienceLevelsList();
		this.getFunctionalAreasList();
		this.getNoticePeriodsList();
	}

	ngOnChanges(changes: SimpleChanges): void {
		// fill fields from the api
		if (changes?.fields?.currentValue) {
			this.fieldsList = changes.fields.currentValue;
		}
		if (changes?.sectionFormData?.currentValue) {
			this.professionalExperiencesValue = changes?.sectionFormData?.currentValue;
		}
	}

	// get professionalExperiencesForms group control
	get professionalExperiencesForms(): FormGroup {
		return this.formGroup.get('professional_experience') as FormGroup;
	}

	get priorExperienceControl(): FormGroup {
		return this.professionalExperiencesForms.get('prior_work_experience') as FormGroup;
	}

	fillDropDownOptions(list: any, dropDown: string): void {
		this.completeRegistrationFormService.fillDropDownOption(list).then((arrayList: any) => {
			this[dropDown].options = arrayList;
		});
	}

	getSectorsList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.sectors,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillDropDownOptions(data.docs, 'sector');
			});
	}

	getExperienceLevelsList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.experienceLevels,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillDropDownOptions(data.docs, 'experienceLevel');
			});
	}

	getFunctionalAreasList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.functionalAreas,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillDropDownOptions(data.docs, 'functionalArea');
			});
	}

	getNoticePeriodsList(): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.noticePeriods,
				{ limit: 200 },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: List) => {
				this.fillDropDownOptions(data.docs, 'noticePeriod');
			});
	}

	initializeValidations(): void {
		if (this.priorExperience.validation) {
			this.priorExperience.validation.required =
				this.completeRegistrationFormService.getFieldValidation('prior_work_experience', this.fields).exists ||
				false;
		}
		if (this.sector.validation) {
			this.sector.validation.required =
				this.completeRegistrationFormService.getFieldValidation('sector_experience', this.fields).exists ||
				false;
		}
		if (this.jobByTitle.validation) {
			this.jobByTitle.validation.required =
				this.completeRegistrationFormService.getFieldValidation('job_by_title', this.fields).exists !== false;
		}
		if (this.functionalArea.validation) {
			this.functionalArea.validation.required =
				this.completeRegistrationFormService.getFieldValidation('functional_area', this.fields).exists || false;
		}
		if (this.experienceLevel.validation) {
			this.experienceLevel.validation.required =
				this.completeRegistrationFormService.getFieldValidation('experience_level', this.fields).exists ||
				false;
		}
		if (this.yearOfExperience.validation) {
			this.yearOfExperience.validation.required =
				this.completeRegistrationFormService.getFieldValidation('years_of_experience', this.fields).exists ||
				false;
		}
		if (this.lastMonthSalary.validation) {
			this.lastMonthSalary.validation.required =
				this.completeRegistrationFormService.getFieldValidation('last_month_salary', this.fields).exists ||
				false;
		}
		if (this.expectedMonthlySalary.validation) {
			this.expectedMonthlySalary.validation.required =
				this.completeRegistrationFormService.getFieldValidation('expected_monthly_salary', this.fields)
					.exists || false;
		}
		if (this.noticePeriod.validation) {
			this.noticePeriod.validation.required =
				this.completeRegistrationFormService.getFieldValidation('notice_period', this.fields).exists || false;
		}
	}

	initializeForm(): void {
		this.initializeValidations();

		this.formGroup.addControl(
			'professional_experience',
			this.fb.group({
				prior_work_experience: this.inputsGenerator.generateFormControl(this.priorExperience),
				sector_experience: this.inputsGenerator.generateFormControl(this.sector),
				job_by_title: this.inputsGenerator.generateFormControl(this.jobByTitle),
				functional_area: this.inputsGenerator.generateFormControl(this.functionalArea),
				experience_level: this.inputsGenerator.generateFormControl(this.experienceLevel),
				years_of_experience: this.inputsGenerator.generateFormControl(this.yearOfExperience),
				last_month_salary: this.inputsGenerator.generateFormControl(this.lastMonthSalary),
				expected_monthly_salary: this.inputsGenerator.generateFormControl(this.expectedMonthlySalary),
				notice_period: this.inputsGenerator.generateFormControl(this.noticePeriod),
			}),
		);

		this.ref.detectChanges();
		this.fillFormValues();
		if (
			this.websiteSettings?.default_values?.jobseeker_sector &&
			!this.completeRegistrationFormService.getFieldValue('sector_experience', this.sectionFormData)
		) {
			this.setSectorDefaultValue(this.websiteSettings.default_values.jobseeker_sector);
		}
	}

	setSectorDefaultValue(sectorValue: DropdownListItem): void {
		this.formGroup.get('professional_experience')?.get('sector_experience')?.setValue(sectorValue._id);
		this.sector = {
			...this.sector,
			config: {
				...this.sector.config,
				currentOption: {
					id: -1,
					key: sectorValue._id,
					value: sectorValue.job_seeker,
				},
			},
		};
	}

	fillFormValues(): void {
		if (this.professionalExperiencesValue) {
			this.professionalExperiencesValue.map((item: any) => {
				if (this.professionalExperiencesForms.controls[item.name]) {
					// if dropdown
					if (this.completeRegistrationFormService.getFieldValue(item.name, this.sectionFormData)?._id) {
						// if selected option not available in response page then push it
						if (item.name === 'sector_experience') {
							this.sector.options?.push({
								id: this.sector?.options.length,
								key: this.completeRegistrationFormService.getFieldValue(item.name, this.sectionFormData)
									?._id,
								value: this.completeRegistrationFormService.getFieldValue(
									item.name,
									this.sectionFormData,
								)?.name,
							});
						} else if (item.name === 'functional_area') {
							this.functionalArea.options?.push({
								id: this.functionalArea?.options.length,
								key: this.completeRegistrationFormService.getFieldValue(item.name, this.sectionFormData)
									?._id,
								value: this.completeRegistrationFormService.getFieldValue(
									item.name,
									this.sectionFormData,
								)?.name,
							});
						}

						this.professionalExperiencesForms.controls[item.name].patchValue(
							this.completeRegistrationFormService.getFieldValue(item.name, this.sectionFormData)._id,
						);
					} else if (item.name === 'prior_work_experience') {
						this.professionalExperiencesForms.patchValue({
							prior_work_experience:
								typeof this.completeRegistrationFormService.getFieldValue(
									item.name,
									this.sectionFormData,
								) === 'undefined'
									? false
									: this.completeRegistrationFormService.getFieldValue(
											item.name,
											this.sectionFormData,
									  ),
						});
					} else if (item.name === 'preferred_currency') {
						this.professionalExperiencesForms.controls[item.name].patchValue(
							this.completeRegistrationFormService.getFieldValue(item.name, this.sectionFormData) ||
								this.websiteSettings.default_currency_obj?._id,
						);
					} else {
						this.professionalExperiencesForms.controls[item.name].patchValue(
							this.completeRegistrationFormService.getFieldValue(item.name, this.sectionFormData),
						);
					}
				}
			});
		}
	}

	// check if should show the field based on the backend
	checkFieldAvailable(fieldName: string): number {
		return this.fieldsList.filter((field: any) => field.name === fieldName).length;
	}
}
