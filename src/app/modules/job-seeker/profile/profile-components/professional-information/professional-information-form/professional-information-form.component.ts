import { FillFieldsService } from '../../services/fill-fields.service';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ListService } from 'src/app/modules/admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { CurrenciesService } from '@shared/services/currencies/currencies.service';
import { List } from '@shared/models/dropdown-values.model';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants/inputs';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-professional-information-form',
	templateUrl: './professional-information-form.component.html',
	styleUrls: ['./professional-information-form.component.scss'],
})
export class ProfessionalInformationFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() fields: any;
	@Input() sectionFormData: any[] = [];
	fieldsList = [];
	canShowYearsOfExperienceField = false;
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
	highestEducation: InputBase<string> = new Dropdown({
		key: 'highest_education',
		value: '',
		label: 'job_seeker.highest_education',
		placeholder: 'job_seeker.highest_education',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	jobType: InputBase<string> = new Dropdown({
		key: 'current_job_type',
		value: '',
		label: 'job_seeker.current_job_type',
		placeholder: 'job_seeker.current_job_type',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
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
	yearOfExperience: InputBase<string> = new TextBox({
		key: 'years_of_experience',
		value: '',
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
		value: '',
		type: 'number',
		label: 'job_seeker.last_month_salary',
		placeholder: 'job_seeker.last_month_salary',
		validation: {
			required: true,
			min: 0,
			max: 9999999999,
		},
	});
	expectedMonthlySalary: InputBase<string> = new TextBox({
		key: 'expected_monthly_salary',
		value: '',
		type: 'number',
		label: 'job_seeker.expected_monthly_salary',
		placeholder: 'job_seeker.expected_monthly_salary',
		validation: {
			required: true,
			min: 0,
			max: 9999999999,
		},
	});
	preferredCurrency: InputBase<string> = new Dropdown({
		key: 'preferred_currency',
		value: '',
		label: 'job_seeker.preferred_currency',
		config: { isSearchable: true },
		validation: {
			required: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private listService: ListService,
		private ref: ChangeDetectorRef,
		private fillFieldsService: FillFieldsService,
		private currenciesService: CurrenciesService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
	}
	initializeForm(): void {
		this.getSectorsList();
		this.getFunctionalAreasList();
		this.getExperienceLevelsList();
		this.getHighestEducationList();
		this.getCurrencies();
		this.getJobTypes();
		this.getNoticePeriods();
		this.formGroup.addControl(
			'professional_experience',
			this.fb.group({
				current_job_type: this.inputsGenerator.generateFormControl(this.jobType),
				sector_experience: this.inputsGenerator.generateFormControl(this.sector),
				functional_area: this.inputsGenerator.generateFormControl(this.functionalArea),
				experience_level: this.inputsGenerator.generateFormControl(this.experienceLevel),
				last_month_salary: this.inputsGenerator.generateFormControl(this.lastMonthSalary),
				...(this.canShowYearsOfExperienceField && {
					years_of_experience: this.inputsGenerator.generateFormControl(this.yearOfExperience),
				}),
				highest_education: this.inputsGenerator.generateFormControl(this.highestEducation),
				expected_monthly_salary: this.inputsGenerator.generateFormControl(this.expectedMonthlySalary),
				notice_period: this.inputsGenerator.generateFormControl(this.noticePeriod),
				preferred_currency: this.inputsGenerator.generateFormControl(this.preferredCurrency),
			}),
		);
		this.ref.detectChanges();
		this.fillFormValues();
	}

	// get professionalExperiencesForms group control
	get professionalExperiencesForms(): FormGroup {
		return this.formGroup.get('professional_experience') as FormGroup;
	}

	fillFormValues(): void {
		if (this.sectionFormData) {
			const data: any[] = [];
			this.sectionFormData.forEach((item: any) => {
				if (this.professionalExperiencesForms.controls[item.name]) {
					if (item.value instanceof Object) {
						data[item.name] = item.value._id;
					} else {
						data[item.name] = item.value;
					}
				}
			});
			this.professionalExperiencesForms.patchValue(data);
		}
	}

	getSectorsList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.sectors,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillFieldsService.fillDropDownValues(this.sector, this.sectionFormData, data.docs);
			});
	}

	getHighestEducationList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.educationLevels,
				{ name: searchQuery?.data?.term, sort: 'order:asc' },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillFieldsService.fillDropDownValues(this.highestEducation, this.sectionFormData, data.docs);
			});
	}

	getJobTypes(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.jobTypes,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe((data: any) => {
				this.fillFieldsService.fillDropDownValues(this.jobType, this.sectionFormData, data.docs);
			});
	}

	getNoticePeriods(): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.noticePeriods,
				{ limit: 200 },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe((data: List) => {
				this.fillFieldsService.fillDropDownValues(this.noticePeriod, this.sectionFormData, data.docs);
			});
	}

	getExperienceLevelsList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.experienceLevels,
				{ name: searchQuery?.data?.term, sort: 'order:asc' },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillFieldsService.fillDropDownValues(this.experienceLevel, this.sectionFormData, data.docs);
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
				this.fillFieldsService.fillDropDownValues(this.functionalArea, this.sectionFormData, data.docs);
			});
	}

	getCurrencies(searchQuery?: { data: { term: string } }): void {
		this.currenciesService.getAllCurrencies({ name: searchQuery?.data?.term || '' }).subscribe((data: List) => {
			this.fillFieldsService.fillDropDownValues(
				this.preferredCurrency,
				this.sectionFormData,
				data.docs,
				true,
				'name',
			);
		});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.canShowYearsOfExperienceField = !data.enable_automatic_years_of_experience_calculation;
			this.initializeForm();
		});
	}
}
