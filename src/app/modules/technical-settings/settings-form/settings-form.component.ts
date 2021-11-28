import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DROPDOWN_VALUES_SECTION_TYPES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { populateDropDownItems } from '@shared/utilities/drop-down-items';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { combineLatest, Observable } from 'rxjs';
import { TechnicalSettingsService } from '../services/technical-settings.service';
import { ListService } from '../../admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { List } from '@shared/models/dropdown-values.model';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { ServiceProviderService } from '@shared/services/service-provider/service-provider.service';

@Component({
	selector: 'hyr-settings-form',
	templateUrl: './settings-form.component.html',
	styleUrls: ['./settings-form.component.scss'],
})
export class SettingsFormComponent implements OnInit {
	formGroup!: FormGroup;
	smsFormGroup!: FormGroup;
	websiteSettings: any = {};
	smsServiceProvidersMap = {};
	smsInputs: InputBase[] = [];
	jobSeekerCountryOfResidence = new Dropdown({
		key: 'jobseeker_country_of_residence',
		value: '',
		label: 'man_power_plan.country_of_residence',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobSeekerNationality = new Dropdown({
		key: 'jobseeker_nationality',
		value: '',
		label: 'job_seeker.nationality',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobSeekerSector = new Dropdown({
		key: 'jobseeker_sector',
		value: '',
		label: 'job_seeker.sector',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobPostCountryOfResidence = new Dropdown({
		key: 'job_post_country_of_residence',
		value: '',
		label: 'man_power_plan.country_of_residence',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobPostNationality = new Dropdown({
		key: 'job_post_nationality',
		value: '',
		label: 'job_seeker.nationality',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobPostSector = new Dropdown({
		key: 'job_post_sector',
		value: '',
		label: 'job_seeker.sector',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	addNationalId = new Checkbox({
		key: 'show_national_id',
		label: 'technical_settings.add_national_id',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});
	canSeeStages = new Checkbox({
		key: 'job_seeker_can_see_stages',
		label: 'technical_settings.can_see_stages',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});
	smsEnabled = new Checkbox({
		key: 'sms_enabled',
		label: 'technical_settings.sms_enabled',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});
	smsApiService = new Dropdown({
		key: 'sms_api_service',
		label: 'technical_settings.sms_api_service',
		validation: {
			required: true,
		},
		options: [],
	});
	scriptsTextArea = new TextArea({
		key: 'script',
		label: '',
		config: {
			hideTopLabel: true,
			rows: 7,
		},
	});

	constructor(
		private inputGeneratorService: InputsGeneratorService,
		private technicalSettingsService: TechnicalSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
		private listService: ListService,
		private serviceProviderService: ServiceProviderService,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.initializeForm();
		this.getWebsiteSettings();
	}

	initializeForm(): void {
		this.formGroup = this.inputGeneratorService.generateFormGroup([
			this.jobSeekerCountryOfResidence,
			this.jobSeekerNationality,
			this.jobSeekerSector,
			this.jobPostCountryOfResidence,
			this.jobPostNationality,
			this.jobPostSector,
			this.addNationalId,
			this.canSeeStages,
			this.smsEnabled,
			this.smsApiService,
			this.scriptsTextArea,
		]);

		this.formGroup.controls.sms_enabled.valueChanges.subscribe(value => this.onSmsEnabledChanged(value));
		this.formGroup.controls.sms_api_service.valueChanges.subscribe(value => {
			this.setupSmsApiInformation(value);
		});

		combineLatest([
			this.loadSectors(DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER),
			this.loadSectors(DROPDOWN_VALUES_SECTION_TYPES.JOB_POST),
			this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER),
			this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_POST),
			this.serviceProviderService.getSmsServiceProviders(),
		]).subscribe(
			([sectorsJobSeeker, sectorsJobPost, countriesJobSeeker, countriesJobPost, smsServiceProviders]) => {
				this.jobSeekerSector.options = populateDropDownItems(sectorsJobSeeker.docs, 'job_seeker');
				this.jobPostSector.options = populateDropDownItems(sectorsJobPost.docs, 'job_post');
				this.jobSeekerNationality.options = populateDropDownItems(countriesJobSeeker.docs, 'job_seeker');
				this.jobSeekerCountryOfResidence.options = populateDropDownItems(countriesJobSeeker.docs, 'job_seeker');
				this.jobPostNationality.options = populateDropDownItems(countriesJobPost.docs, 'job_post');
				this.jobPostCountryOfResidence.options = populateDropDownItems(countriesJobPost.docs, 'job_post');
				this.smsApiService.options = populateDropDownItems(smsServiceProviders, 'name');
				smsServiceProviders.forEach((serviceProvider: any) => {
					this.smsServiceProvidersMap[serviceProvider._id] = serviceProvider;
				});
				this.setupSmsApiInformation(this.websiteSettings.sms_api_service);
				this.onSmsEnabledChanged(this.websiteSettings.sms_enabled);
			},
		);
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(websiteSettings => {
			this.websiteSettings = websiteSettings;
			let formValue: any = {};
			if (websiteSettings.default_values) {
				formValue = {
					job_post_country_of_residence: websiteSettings.default_values.job_post_country_of_residence?._id,
					job_post_nationality: websiteSettings.default_values.job_post_nationality?._id,
					job_post_sector: websiteSettings.default_values.job_post_sector?._id,
					jobseeker_country_of_residence: websiteSettings.default_values.jobseeker_country_of_residence?._id,
					jobseeker_nationality: websiteSettings.default_values.jobseeker_nationality?._id,
					jobseeker_sector: websiteSettings.default_values.jobseeker_sector?._id,
				};
			}
			formValue.show_national_id = websiteSettings.show_national_id;
			formValue.script = websiteSettings.script;
			formValue.job_seeker_can_see_stages = websiteSettings.job_seeker_can_see_stages;
			formValue.sms_enabled = websiteSettings.sms_enabled;
			formValue.sms_api_service = websiteSettings.sms_api_service;
			formValue.sms_api_information = websiteSettings.sms_api_information || {};
			this.ref.detectChanges();
			this.formGroup.patchValue(formValue);
			this.setupFormInputsOptions(websiteSettings);
		});
	}

	setupSmsApiInformation(value: any): void {
		if (this.smsFormGroup) {
			for (const key of Object.keys(this.smsFormGroup.controls)) {
				this.smsFormGroup.removeControl(key);
			}
		}

		this.smsInputs = [];
		if (value && this.smsServiceProvidersMap[value]) {
			this.smsServiceProvidersMap[value].fields.map((field: any) => {
				const input = new TextBox({
					key: `${field}`,
					label: `technical_settings.sms_api_information.${field}`,
					value: (this.websiteSettings?.sms_api_information || {})[field] || '',
					validation: {
						required: true,
					},
				});
				this.smsInputs.push(input);
			});
			this.smsFormGroup = this.inputGeneratorService.generateFormGroup(this.smsInputs);
			this.formGroup.setControl('sms_api_information', this.smsFormGroup);
		}
	}

	onSmsEnabledChanged(value: any): void {
		const functionName: string = value ? 'enable' : 'disable';
		this.formGroup.controls.sms_api_service[functionName]();
		if (this.smsFormGroup) {
			for (const key of Object.keys(this.smsFormGroup.controls)) {
				this.smsFormGroup.controls[key][functionName]();
			}
		}
	}

	loadSectors(type: string, term?: string): Observable<List> {
		return this.listService.getList(apiPaths.admin.dropdownValues.sectors, { name: term }, type);
	}

	loadCountries(type: string, term?: string): Observable<List> {
		return this.listService.getList(apiPaths.admin.dropdownValues.countries, { name: term }, type);
	}

	dropdownSearched(event: any, input: InputBase): void {
		let loadData: Observable<any> = new Observable();
		switch (input.key) {
			case this.jobSeekerCountryOfResidence.key:
				loadData = this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER, event.data.term);
				break;
			case this.jobSeekerNationality.key:
				loadData = this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER, event.data.term);
				break;
			case this.jobSeekerSector.key:
				loadData = this.loadSectors(DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER, event.data.term);
				break;
			case this.jobPostCountryOfResidence.key:
				loadData = this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_POST, event.data.term);
				break;
			case this.jobPostNationality.key:
				loadData = this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_POST, event.data.term);
				break;
			case this.jobPostSector.key:
				loadData = this.loadSectors(DROPDOWN_VALUES_SECTION_TYPES.JOB_POST, event.data.term);
				break;
			default:
				break;
		}
		loadData.subscribe(data => {
			input.options = populateDropDownItems(data.docs);
		});
	}

	formSubmitted(): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (this.formGroup.valid) {
			const body = {
				default_values: {
					...(this.formGroup.value.job_post_country_of_residence && {
						job_post_country_of_residence: this.formGroup.value.job_post_country_of_residence,
					}),
					...(this.formGroup.value.job_post_nationality && {
						job_post_nationality: this.formGroup.value.job_post_nationality,
					}),
					...(this.formGroup.value.job_post_sector && {
						job_post_sector: this.formGroup.value.job_post_sector,
					}),
					...(this.formGroup.value.jobseeker_country_of_residence && {
						jobseeker_country_of_residence: this.formGroup.value.jobseeker_country_of_residence,
					}),
					...(this.formGroup.value.jobseeker_nationality && {
						jobseeker_nationality: this.formGroup.value.jobseeker_nationality,
					}),
					...(this.formGroup.value.jobseeker_sector && {
						jobseeker_sector: this.formGroup.value.jobseeker_sector,
					}),
				},
				show_national_id: this.formGroup.value.show_national_id || false,
				job_seeker_can_see_stages: this.formGroup.value.job_seeker_can_see_stages || false,
				sms_enabled: this.formGroup.value.sms_enabled || false,
				sms_api_service: this.formGroup.controls.sms_api_service.value,
				sms_api_information: this.formGroup.controls.sms_api_information.value,
				...(this.formGroup.value.script && {
					script: this.formGroup.value.script,
				}),
			};
			this.technicalSettingsService.setTechnicalSettings(body).subscribe(() => {
				this.toastService.show(this.translateService.instant('technical_settings.submitted_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			});
		}
	}

	setupCurrentOption(currentOption: { id: number; key: string; value: string }, input: InputBase<{}>): InputBase<{}> {
		return {
			...input,
			config: {
				...input.config,
				currentOption,
			},
		};
	}

	setupFormInputsOptions(websiteSettings: WebsiteSettings): void {
		if (websiteSettings.default_values?.jobseeker_country_of_residence) {
			this.jobSeekerCountryOfResidence = this.setupCurrentOption(
				{
					id: -1,
					key: websiteSettings.default_values.jobseeker_country_of_residence._id,
					value: websiteSettings.default_values.jobseeker_country_of_residence.job_seeker,
				},
				this.jobSeekerCountryOfResidence,
			) as any;
		}
		if (websiteSettings.default_values?.job_post_country_of_residence) {
			this.jobPostCountryOfResidence = this.setupCurrentOption(
				{
					id: -1,
					key: websiteSettings.default_values.job_post_country_of_residence._id,
					value: websiteSettings.default_values.job_post_country_of_residence.job_post,
				},
				this.jobPostCountryOfResidence,
			) as any;
		}
		if (websiteSettings.default_values?.jobseeker_nationality) {
			this.jobSeekerNationality = this.setupCurrentOption(
				{
					id: -1,
					key: websiteSettings.default_values.jobseeker_nationality._id,
					value: websiteSettings.default_values.jobseeker_nationality.job_seeker,
				},
				this.jobSeekerNationality,
			) as any;
		}
		if (websiteSettings.default_values?.job_post_nationality) {
			this.jobPostNationality = this.setupCurrentOption(
				{
					id: -1,
					key: websiteSettings.default_values.job_post_nationality._id,
					value: websiteSettings.default_values.job_post_nationality.job_post,
				},
				this.jobPostNationality,
			) as any;
		}
		if (websiteSettings.default_values?.jobseeker_sector) {
			this.jobSeekerSector = this.setupCurrentOption(
				{
					id: -1,
					key: websiteSettings.default_values.jobseeker_sector._id,
					value: websiteSettings.default_values.jobseeker_sector.job_seeker,
				},
				this.jobSeekerSector,
			) as any;
		}
		if (websiteSettings.default_values?.job_post_sector) {
			this.jobPostSector = this.setupCurrentOption(
				{
					id: -1,
					key: websiteSettings.default_values.job_post_sector._id,
					value: websiteSettings.default_values.job_post_sector.job_post,
				},
				this.jobPostSector,
			) as any;
		}
	}
}
