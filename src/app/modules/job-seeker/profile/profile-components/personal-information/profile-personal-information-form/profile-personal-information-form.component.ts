import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { generateDateObject } from '@shared/utilities/dates';
import { Language, Profile } from '@shared/models/profile.model';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { FillFieldsService } from '../../services/fill-fields.service';
import { ListService } from '../../../../../admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { List } from '@shared/models/dropdown-values.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { HIDDEN_FIELDS, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-profile-personal-information-form',
	templateUrl: './profile-personal-information-form.component.html',
	styleUrls: ['./profile-personal-information-form.component.scss'],
})
export class ProfilePersonalInformationFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() profile!: Profile;
	@Input() sectionFormData: any;
	languagesData: any;
	websiteSettings!: WebsiteSettings;
	nationalitiesList!: List;
	hiddenFields = HIDDEN_FIELDS;
	nationality: InputBase<string> = new Dropdown({
		key: 'nationality',
		value: '',
		label: 'job_seeker.nationality',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	maritalStatus: InputBase<string> = new Dropdown({
		key: 'marital_status',
		value: '',
		label: 'job_seeker.marital_status',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	gender: InputBase<string> = new Dropdown({
		key: 'gender',
		value: '',
		label: 'job_seeker.gender',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	visaStatus: InputBase<string> = new Dropdown({
		key: 'visa_status',
		value: '',
		label: 'job_seeker.visa_status',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	residencyId: InputBase<string> = new TextBox({
		key: 'residency_id',
		value: '',
		type: 'text',
		label: 'job_seeker.residency_id',
		placeholder: 'job_seeker.residency_id',
		validation: {
			required: true,
		},
	});
	dateOfBirth: InputBase<string> = new Datepicker({
		key: 'date_of_birth',
		label: 'job_seeker.date_of_birth',
		value: '',
		type: 'date',
		validation: {
			required: true,
			max: generateDateObject(new Date()),
		},
	});
	drivingLicense: InputBase<string | boolean> = new Radio({
		key: 'driving_license',
		value: false,
		label: 'job_seeker.driving_license',
		config: {
			classes: 'mt-2',
			values: [
				{ value: true, label: 'yes', classes: 'flex-grow-1' },
				{ value: false, label: 'no', classes: 'flex-grow-1' },
			],
		},
	});
	countryOfIssue: DynamicInput | undefined = undefined;
	homeAddress = new TextBox({
		key: 'home_address',
		label: 'job_seeker.home_address',
	});

	constructor(
		private fb: FormBuilder,
		private inputsGenerator: InputsGeneratorService,
		private ref: ChangeDetectorRef,
		private fillFieldsService: FillFieldsService,
		private listService: ListService,
		public websiteSettingsService: WebsiteSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.convertHiddenFieldsIntoOptional();
		this.initializeForm();
		this.getWebsiteSettings();
		this.validateDateOfBirth();
	}

	convertHiddenFieldsIntoOptional(): void {
		this.nationality.validation = {
			...this.nationality.validation,
			required: !this.websiteSettingsService.isHiddenField('nationality'),
		};
		this.maritalStatus.validation = {
			...this.maritalStatus.validation,
			required: !this.websiteSettingsService.isHiddenField('maritalStatus'),
		};
		this.gender.validation = {
			...this.gender.validation,
			required: !this.websiteSettingsService.isHiddenField('gender'),
		};
		this.dateOfBirth.validation = {
			...this.dateOfBirth.validation,
			required: !this.websiteSettingsService.isHiddenField('dateOfBirth'),
		};
	}

	initializeForm(): void {
		this.getNationalitiesList();
		this.getMaritalStatusList();
		this.getGenderList();
		this.getVisaStatus();
		this.formGroup.addControl(
			'personal_information',
			this.fb.group({
				nationality: this.inputsGenerator.generateFormControl(this.nationality),
				marital_status: this.inputsGenerator.generateFormControl(this.maritalStatus),
				gender: this.inputsGenerator.generateFormControl(this.gender),
				visa_status: this.inputsGenerator.generateFormControl(this.visaStatus),
				residency_id: this.inputsGenerator.generateFormControl(this.residencyId),
				date_of_birth: this.inputsGenerator.generateFormControl(this.dateOfBirth),
				driving_license: this.inputsGenerator.generateFormControl(this.drivingLicense),
				home_address: this.inputsGenerator.generateFormControl(this.homeAddress),
			}),
		);
		this.ref.detectChanges();
		this.fillFormValues();
	}

	fillFormValues(): void {
		if (this.sectionFormData) {
			const data: any = {};
			this.sectionFormData.forEach((item: any) => {
				// TODO :: to be removed after create dynamic profile
				if (item.name === 'country_of_issue') {
					this.countryOfIssue = {
						key: 'country_of_issue',
						placeholder: '',
						label: 'job_seeker.country_of_issue',
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
						dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
						dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
						answer: item.value._id,
					};
				} else if (this.personalInformationForm.controls[item.name]) {
					if (item.value._id) {
						data[item.name] = item.value._id;
						if (item.name === 'languages') {
							data[item.name] = item.value.map((language: Language) => {
								return language.language.job_seeker;
							});
						}
					} else {
						data[item.name] = item.value === '' ? null : item.value;
						if (item.name === 'date_of_birth' || item.name === 'joining_date') {
							data[item.name] = item.value ? generateDateObject(item.value, true) : null;
						}
						if (item.name === 'driving_license') {
							data[item.name] = item.value || false;
						}
					}
				}
			});
			this.languagesData = this.sectionFormData.find((item: any) => item.name === 'languages').value;
			this.personalInformationForm.patchValue(data);
		}
	}
	// get personal information form group control
	get personalInformationForm(): FormGroup {
		return this.formGroup.get('personal_information') as FormGroup;
	}

	getNationalitiesList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.countries,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.nationalitiesList = data;
				this.fillFieldsService.fillDropDownValues(this.nationality, this.sectionFormData, data.docs);
			});
	}

	getMaritalStatusList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.maritalStatuses,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillFieldsService.fillDropDownValues(this.maritalStatus, this.sectionFormData, data.docs);
			});
	}

	getGenderList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.genders,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillFieldsService.fillDropDownValues(this.gender, this.sectionFormData, data.docs);
			});
	}

	getVisaStatus(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.visaStatuses,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillFieldsService.fillDropDownValues(this.visaStatus, this.sectionFormData, data.docs);
			});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(settings => {
			this.websiteSettings = settings;
		});
	}

	validateDateOfBirth(): void {
		const formData = generateDateObject(
			this.sectionFormData.find((section: any) => section.name === 'date_of_birth').value,
		);
		const todayDate = generateDateObject(new Date());
		if (
			formData.year > todayDate.year ||
			(formData.year === todayDate.year && formData.month > todayDate.month) ||
			(formData.year === todayDate.year && formData.month === todayDate.month && formData.day > todayDate.day)
		) {
			this.toastService.show(this.translateService.instant('job_seeker.wrong_birth_date'), {
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		}
	}
}
