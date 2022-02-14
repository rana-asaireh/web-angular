import { TranslateService } from '@ngx-translate/core';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { FillFieldsService } from '../../services/fill-fields.service';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DROPDOWN_VALUES_SECTION_TYPES, NOTICE_PERIODS } from '@shared/constants';
import { ListService } from 'src/app/modules/admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrenciesService } from '@shared/services/currencies/currencies.service';
import { Item, List } from '@shared/models/dropdown-values.model';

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
	sector: InputBase<string> = new Dropdown({
		key: 'sector_experience',
		value: '',
		label: 'job_seeker.sector_experience',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			translationsPrefix: 'sectors',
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
			translationsPrefix: 'functionalAreas',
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
			translationsPrefix: 'experienceLevels',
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
			translationsPrefix: 'educationalLevels',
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
			translationsPrefix: 'jobTypes',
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
		options: NOTICE_PERIODS.slice(),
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
		},
	});
	preferredCurrency: InputBase<string> = new Dropdown({
		key: 'preferred_currency',
		value: '',
		label: 'job_seeker.preferred_currency',
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private listService: ListService,
		private ref: ChangeDetectorRef,
		private fillFieldsService: FillFieldsService,
		private websiteSettings: WebsiteSettingsService,
		private translateService: TranslateService,
		private currenciesService: CurrenciesService,
	) {}

	ngOnInit(): void {
		this.initializeForm();
	}
	initializeForm(): void {
		this.getSectorsList();
		this.getFunctionalAreasList();
		this.getExperienceLevelsList();
		this.getHighestEducationList();
		this.getCurrencies();
		this.loadCurrency();
		this.getJobTypes();
		this.formGroup.addControl(
			'professional_experience',
			this.fb.group({
				current_job_type: this.inputsGenerator.generateFormControl(this.jobType),
				sector_experience: this.inputsGenerator.generateFormControl(this.sector),
				functional_area: this.inputsGenerator.generateFormControl(this.functionalArea),
				experience_level: this.inputsGenerator.generateFormControl(this.experienceLevel),
				years_of_experience: this.inputsGenerator.generateFormControl(this.yearOfExperience),
				last_month_salary: this.inputsGenerator.generateFormControl(this.lastMonthSalary),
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

	loadCurrency(): void {
		this.websiteSettings.websiteSettingsObservable$.subscribe((result: WebsiteSettings) => {
			const currency = result.default_currency;
			this.expectedMonthlySalary.label = `${this.translateService.instant(
				'job_seeker.expected_monthly_salary',
			)} (${currency})`;
			this.lastMonthSalary.label = `${this.translateService.instant(
				'job_seeker.last_month_salary',
			)} (${currency})`;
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
				this.fillFieldsService.fillDropDownValues(this.sector, this.sectionFormData, data.docs);
			});
	}

	getHighestEducationList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.educationLevels,
				{ name: searchQuery?.data?.term },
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
	getExperienceLevelsList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.experienceLevels,
				{ name: searchQuery?.data?.term },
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

	getCurrencies(searchQuery: string = ''): void {
		this.currenciesService.getAllCurrencies({ name: searchQuery }).subscribe((data: List) => {
			this.preferredCurrency.options = data.docs.map((currency: Item, index: number) => {
				return {
					id: index,
					key: currency._id,
					value: currency.name,
				};
			});
		});
	}
}
