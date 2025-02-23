import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase, Option } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Certificate } from '@shared/models/certificate.model';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { VisaStatus } from '@shared/models/visa-status.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CountriesAndCitiesService } from 'src/app/modules/admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { ListService } from 'src/app/modules/admin/dropdown-values/list/list.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { TranslateService } from '@ngx-translate/core';
import {
	DOC_EXTENSIONS,
	DROPDOWN_VALUES_SECTION_TYPES,
	IMAGE_EXTENSIONS,
	PDF_EXTENSIONS,
	VISA_STATUSES_KEYS,
} from '@shared/constants/inputs';
import { CertificatesModalComponent } from '../../certificates-modal/certificates-modal.component';
import { isNotNullable } from '@shared/utilities/object';
import { NAME_REGEX } from '@shared/constants/regex';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { User } from '@shared/models/user.model';
import { generateDateObject } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-upload-cv-submit-form',
	templateUrl: './upload-cv-submit-form.component.html',
	styleUrls: ['./upload-cv-submit-form.component.scss'],
})
export class UploadCvSubmitFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() filesUploaded!: { profilePictureUploaded: boolean; cvUploaded: boolean };
	@Input() isAgency = true;
	@Input() formValue: any;
	@Input() certificates: Certificate[] = [];
	@Input() websiteSettings!: WebsiteSettings;
	@Input() emailDisabled = false;
	@Input() isEmailRequired = true;
	@Input() currentOptions: { [key: string]: Option } = {};
	@Input() candidateId = '';
	@Input() customizedRequiredFieldsValidations: { [key: string]: boolean } = {};
	@Input() jobseekerParsedData?: User;

	schemas: InputBase<string>[] = [];
	applyCvCustomizationValidation = false;
	fileUploadInputs: FileUpload[] = [
		new FileUpload({
			key: 'profile_picture',
			label: 'talent_acquisition.profile_picture',
			value: '',
			config: {
				hideTopLabel: true,
				accept: 'image/*',
				extensions: IMAGE_EXTENSIONS,
				icon: 'ri-user-line',
				mainHint: 'agency.profile_picture',
				fileMaxSize: 3,
				showPreviewContainer: true,
			},
			validation: { required: false },
		}),
		new FileUpload({
			key: 'cv',
			label: 'talent_acquisition.cv',
			value: '',
			config: {
				hideTopLabel: true,
				accept: '.pdf,.doc,.docx',
				extensions: [...PDF_EXTENSIONS, ...DOC_EXTENSIONS],
				icon: 'ri-file-pdf-line',
				mainHint: 'agency.upload_cv',
				fileMaxSize: 3,
				showPreviewContainer: true,
			},
			validation: { required: false },
		}),
	];
	summary = new TextArea({
		key: 'summary',
		label: 'talent_acquisition.summary',
		config: {
			rows: 12,
			autoResize: true,
			maxRows: 20,
		},
	});
	selectedCountry = '';
	citizenVisaStatusObj: VisaStatus | undefined;

	constructor(
		private inputGeneratorService: InputsGeneratorService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private listService: ListService,
		public modalService: NgbModal,
		private ref: ChangeDetectorRef,
		public websiteSettingsService: WebsiteSettingsService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.applyCvCustomizationValidation = !(
			this.websiteSettings.apply_new_agency_work_flow &&
			this.isAgency &&
			!this.candidateId
		);
		this.generateInputsSchemas();
		this.attachValidationToInputs();
		this.initializeForm();
		this.loadCountries(1, 'current_country_of_residence');
		this.loadCountries(1, 'nationality');
		this.loadEducationalQualification(1);
		this.loadVisaStatus(1, '', true);
		this.loadExperienceSector(1);
		this.loadGenders(1);
		this.loadExpectedMonthlySalaryRange(1);
	}

	generateInputsSchemas(): void {
		const { apply_new_agency_work_flow, upload_cv_expected_salary_percentage_range_enabled } = this.websiteSettings;
		const { years_of_experience, highest_education } = this.customizedRequiredFieldsValidations;
		const candidateIdAndIsAgency = this.candidateId && this.isAgency;
		this.schemas = [
			new TextBox({
				key: 'first_name',
				value: '',
				label: 'agency.first_name',
				placeholder: 'others.enter_v2',
				validation: {
					required: true,
					min: 2,
					max: 50,
					pattern: NAME_REGEX,
				},
				config: {
					custom_hint: 'job_seeker.name_hint',
				},
			}),
			new TextBox({
				key: 'last_name',
				value: '',
				label: 'agency.last_name',
				placeholder: 'others.enter_v2',
				validation: {
					required: true,
					min: 2,
					max: 50,
					pattern: NAME_REGEX,
				},
				config: {
					custom_hint: 'job_seeker.name_hint',
				},
			}),
			new TextBox({
				key: 'email',
				type: 'email',
				label: 'agency.email_id',
				placeholder: 'others.enter_v2',
				validation: { required: this.isEmailRequired },
			}),
			new TextBox({
				key: 'job_title',
				value: '',
				label: 'agency.title',
				placeholder: 'others.enter_v2',
				validation: {
					required: false,
				},
			}),
			new Datepicker({
				key: 'date_of_birth',
				label: 'agency.date_of_birth',
				placeholder: 'others.select',
				validation: { required: false },
				config: {
					hideField: true,
					defaultEmpty: !this.customizedRequiredFieldsValidations?.date_of_birth,
				},
			}),
			new Dropdown({
				key: 'gender',
				label: 'agency.gender',
				config: {
					isSearchable: true,
					currentOption: this.currentOptions?.gender,
				},
				options: [],
				placeholder: 'others.select',
				validation: { required: false },
			}),
			new Dropdown({
				key: 'nationality',
				label: 'agency.nationality',
				config: {
					isSearchable: true,
					currentOption: this.currentOptions?.nationality,
				},
				options: [],
				validation: { required: false },
				placeholder: 'others.select',
			}),
			new Dropdown({
				key: 'highest_education',
				label: 'agency.educational_qualification',
				config: {
					isSearchable: true,
					currentOption: this.currentOptions?.highest_education,
				},
				options: [],
				validation: {
					required: apply_new_agency_work_flow
						? (candidateIdAndIsAgency || !this.isAgency) && highest_education
						: highest_education,
				},
				placeholder: 'others.select',
			}),
			new Dropdown({
				key: 'current_country_of_residence',
				label: 'agency.current_location',
				placeholder: 'others.select',
				config: {
					isSearchable: true,
					currentOption: this.currentOptions?.current_country_of_residence,
					hideField: true,
				},
				options: [],
				validation: { required: false },
			}),
			new Dropdown({
				key: 'current_city_of_residence',
				label: 'agency.city',
				config: {
					isSearchable: true,
					currentOption: this.currentOptions?.current_city_of_residence,
					hideField: true,
				},
				options: [],
				validation: { required: false },
				placeholder: 'others.select',
			}),
			new Dropdown({
				key: 'sector_experience',
				label: 'agency.experience_v1',
				config: {
					isSearchable: true,
					currentOption: {},
					hideField: true,
				},
				options: [],
				placeholder: 'others.select',
				validation: { required: false },
			}),
			new TextBox({
				key: 'years_of_experience',
				type: 'number',
				label: 'agency.years_of_experience',
				validation: {
					required: apply_new_agency_work_flow
						? (candidateIdAndIsAgency || !this.isAgency) && years_of_experience
						: years_of_experience,
					min: 0,
					max: 60,
				},
				placeholder: 'others.enter_v2',
			}),
			new TextBox({
				key: 'current_salary',
				type: 'number',
				label: 'agency.current_salary',
				validation: { required: false, min: 0, max: 9999999999 },
				config: { hideField: true },
				placeholder: 'others.enter_v2',
			}),
			upload_cv_expected_salary_percentage_range_enabled
				? new Dropdown({
						key: 'expected_monthly_salary_percentage_range',
						label: 'agency.salary_percentage_range',
						placeholder: 'others.select',
						config: {
							isSearchable: true,
							currentOption: {},
							hideField: true,
						},
						options: [],
						validation: { required: false },
				  })
				: new TextBox({
						key: 'expected_monthly_salary',
						type: 'number',
						label: 'agency.expected_salary',
						validation: { required: false, min: 0, max: 9999999999 },
						config: { hideField: true },
						placeholder: 'others.enter_v2',
				  }),

			new Datepicker({
				key: 'availability',
				label: 'agency.availability',
				validation: { required: false },
				config: { hideField: true },
				placeholder: 'others.select',
			}),
			new PhoneInput({
				key: 'mobile_number',
				type: 'phone-input',
				label: 'agency.phone',
				value: '',
				validation: { required: false },
				placeholder: 'others.enter_v2',
			}),
			new Dropdown({
				key: 'visa_status',
				label: 'agency.visa_status',
				config: {
					isSearchable: true,
					currentOption: {},
					hideField: true,
				},
				options: [],
				validation: { required: false },
				placeholder: 'others.select',
			}),
			new Datepicker({
				key: 'visa_expiry_date',
				label: 'agency.visa_expiry_date_if_any',
				config: { defaultEmpty: true, hideField: true },
				placeholder: 'others.enter_v2',
				validation: {},
			}),
		];
	}
	attachValidationToInputs(): void {
		this.schemas.forEach((schema: InputBase<string>) => {
			const isFieldHidden = this.websiteSettingsService.isHiddenField(schema.key);
			const isCustomizedValidationRequired = this.customizedRequiredFieldsValidations[schema.key];
			const isSchemaValidationRequired = schema.validation?.required;
			schema.validation = {
				...schema?.validation,
				required: isFieldHidden
					? false
					: this.applyCvCustomizationValidation
					? isCustomizedValidationRequired
					: isSchemaValidationRequired,
			};
		});
		if (this.applyCvCustomizationValidation) {
			this.fileUploadInputs.forEach(input => {
				input.validation = {
					...input.validation,
					required: this.customizedRequiredFieldsValidations[input.key],
				};
			});
			this.summary.validation = {
				...this.summary?.validation,
				required: !!this.customizedRequiredFieldsValidations.summary,
			};
		}
	}

	setDefaultValues(websiteSettings: WebsiteSettings): void {
		if (websiteSettings.default_values) {
			this.form.patchValue({
				nationality: websiteSettings.default_values?.jobseeker_nationality?._id,
				current_country_of_residence: websiteSettings.default_values?.jobseeker_country_of_residence?._id,
			});
			if (websiteSettings.default_values.jobseeker_country_of_residence) {
				this.selectedCountry = websiteSettings.default_values.jobseeker_country_of_residence._id;
				this.loadCountryCities(1);
			}
			this.setupDefaultFieldsCurrentOptions(websiteSettings);
		}
	}

	setupDefaultFieldsCurrentOptions(websiteSettings: WebsiteSettings): void {
		// nationality
		const nationalityInput = this.schemas.find(schema => schema.key === 'nationality');
		if (websiteSettings.default_values?.jobseeker_nationality && nationalityInput) {
			this.setupFieldCurrentOption(nationalityInput, websiteSettings.default_values.jobseeker_nationality);
		}
		// country of residence
		const countryOfResidenceInput = this.schemas.find(schema => schema.key === 'current_country_of_residence');
		if (websiteSettings.default_values?.jobseeker_country_of_residence && countryOfResidenceInput) {
			this.setupFieldCurrentOption(
				countryOfResidenceInput,
				websiteSettings.default_values.jobseeker_country_of_residence,
			);
		}
	}

	setupFieldCurrentOption(input: InputBase<string>, valueFromSettings: DropdownListItem): void {
		if (!input.options?.some(option => option.key === valueFromSettings._id)) {
			input.options?.push({
				id: -1,
				key: valueFromSettings._id,
				value: valueFromSettings.job_seeker,
			});
		}
	}

	initializeForm(): void {
		const cv = this.formValue?.cv || this.jobseekerParsedData?.cvs?.[0]?.file;
		this.schemas.forEach(schema => {
			this.form.addControl(schema.key, this.inputGeneratorService.generateFormControl(schema));
		});
		this.fileUploadInputs.forEach(fileUploadInput => {
			if (fileUploadInput.key === 'cv' && cv) {
				fileUploadInput.value = cv;
			}
			this.form.addControl(fileUploadInput.key, this.inputGeneratorService.generateFormControl(fileUploadInput));
		});
		if (this.applyCvCustomizationValidation) {
			this.form.addControl(this.summary.key, this.inputGeneratorService.generateFormControl(this.summary));
		}
		this.fileUploadInputs.forEach((fileUploadInput, index) => {
			const fileUploadInputKey = fileUploadInput.key;
			const formValueKey = this.formValue?.[fileUploadInputKey];
			if (fileUploadInputKey === 'cv' && formValueKey) {
				fileUploadInput.value = formValueKey;
				this.filesUploaded.cvUploaded = true;
			} else if (fileUploadInputKey === 'profile_picture' && formValueKey) {
				fileUploadInput.value = formValueKey;
				this.filesUploaded.profilePictureUploaded = true;
			}
			this.fileUploadInputs[index] = { ...fileUploadInput };
		});
		this.ref.detectChanges();
		if (this.websiteSettings) {
			this.setDefaultValues(this.websiteSettings);
		}
		if (this.formValue) {
			this.form.patchValue(this.formValue);
		}
		if (this.emailDisabled) {
			this.schemas.forEach(input => {
				if (input.key === 'email') {
					input.config = {
						isDisabled: this.emailDisabled,
					};
				}
			});
		}
		if (this.jobseekerParsedData) {
			this.patchJobseekerParsedData();
		}
	}

	patchJobseekerParsedData(): void {
		const { date_of_birth } = this.jobseekerParsedData || {};
		const jobseekerFormParsedData = {
			...this.jobseekerParsedData,
			...(date_of_birth && { date_of_birth: generateDateObject(this.jobseekerParsedData?.date_of_birth) }),
		};
		if (this.currentOptions) {
			Object.keys(this.currentOptions).forEach(inputKey => {
				jobseekerFormParsedData[inputKey] = this.currentOptions[inputKey].key;
			});
		}
		this.form.patchValue(jobseekerFormParsedData);
	}

	loadCountries(page: number, fieldName: string, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.countries,
				{ name: term, page },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe(response => {
				this.populateDropdownValues(response, fieldName);
			});
	}

	loadCountryCities(page: number, term?: string): void {
		if (this.selectedCountry) {
			this.countriesAndCitiesService
				.getCitiesList(
					this.selectedCountry,
					{ name: term || '', page },
					DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
				)
				.subscribe(response => {
					this.populateDropdownValues(response, 'current_city_of_residence');
				});
		} else {
			this.populateDropdownValues({ docs: [] }, 'current_city_of_residence');
		}
	}

	loadEducationalQualification(page: number, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.educationLevels,
				{ name: term, page, sort: 'order:asc' },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe(response => {
				this.populateDropdownValues(response, 'highest_education');
			});
	}

	loadVisaStatus(page: number, term?: string, firstCall = false): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.visaStatuses,
				{ name: term, page },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe(response => {
				const citizenVisaStatus = response.docs.find(visaStatus => {
					return visaStatus.key === VISA_STATUSES_KEYS.CITIZEN;
				});
				if (citizenVisaStatus) {
					this.citizenVisaStatusObj = citizenVisaStatus;
				}
				this.populateDropdownValues(response, 'visa_status');
				if (firstCall) {
					this.checkCountryAndNationality();
				}
			});
	}

	loadExperienceSector(page: number, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.sectors,
				{ name: term, page },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((response: any) => {
				this.populateDropdownValues(response, 'sector_experience');
			});
	}

	loadGenders(page: number, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.genders,
				{ name: term, page },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((response: any) => {
				this.populateDropdownValues(response, 'gender');
			});
	}

	loadExpectedMonthlySalaryRange(page: number, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.expected_monthly_salary_percentage_ranges,
				{ name: term, page },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((response: any) => {
				this.populateDropdownValues(response, 'expected_monthly_salary_percentage_range');
			});
	}

	populateDropdownValues(response: any, fieldName: string): void {
		const currentLang = this.translateService.currentLang.toUpperCase();
		const fieldIndex = this.schemas.findIndex(field => {
			return field.key === fieldName;
		});
		if (fieldIndex >= 0 && this.schemas[fieldIndex].options) {
			// i have to use splice to maintain options array reference
			this.schemas[fieldIndex].options?.splice(
				0,
				this.schemas[fieldIndex].options?.length || 0,
				...response.docs.map((fieldObject: any, index: number) => {
					return {
						id: index,
						key: fieldObject._id,
						value: fieldObject?.translations?.[currentLang]?.job_seeker || fieldObject.job_seeker,
					};
				}),
			);
		}
	}

	dropDownSearch(event: any, schema: InputBase<string>): void {
		switch (schema.key) {
			case 'nationality':
				this.loadCountries(1, schema.key, event.data.term);
				break;
			case 'current_country_of_residence':
				this.loadCountries(1, schema.key, event.data.term);
				break;
			case 'current_city_of_residence':
				this.loadCountryCities(1, event.data.term);
				break;
			case 'highest_education':
				this.loadEducationalQualification(1, event.data.term);
				break;
			case 'visa_status':
				this.loadVisaStatus(1, event.data.term);
				break;
			case 'sector_experience':
				this.loadExperienceSector(1, event.data.term);
				break;
			case 'gender':
				this.loadGenders(1, event.data.term);
				break;
			case 'expected_monthly_salary_percentage_range':
				this.loadGenders(1, event.data.term);
				break;
			default:
				break;
		}
	}

	dropDownChanged(event: any, schema: InputBase<string>): void {
		if (schema.key === 'current_country_of_residence') {
			this.selectedCountry = event.id || '';
			this.form.get('current_city_of_residence')?.reset();
			this.loadCountryCities(1);
			this.checkCountryAndNationality();
		} else if (schema.key === 'nationality') {
			this.checkCountryAndNationality();
		}
	}

	fileUploaded(fileUploadInput: FileUpload): void {
		if (fileUploadInput.key === 'cv') {
			this.filesUploaded.cvUploaded = true;
		}
		if (fileUploadInput.key === 'profile_picture') {
			this.filesUploaded.profilePictureUploaded = true;
		}
	}

	fileRemoved(fileUploadInput: FileUpload): void {
		if (fileUploadInput.key === 'profile_picture') {
			// profile_picture is not required
			this.filesUploaded.profilePictureUploaded = true;
		} else if (fileUploadInput.key === 'cv') {
			this.filesUploaded.cvUploaded = true;
		}
	}

	fileStartedUploading(fileUploadInput: FileUpload): void {
		if (fileUploadInput.key === 'profile_picture') {
			this.filesUploaded.profilePictureUploaded = false;
		} else if (fileUploadInput.key === 'cv') {
			this.filesUploaded.cvUploaded = false;
		}
	}

	openCertificatesModal(index?: number): void {
		const modal = this.modalService.open(CertificatesModalComponent, {
			size: 'xl',
		});

		if (isNotNullable(index) && index !== undefined) {
			modal.componentInstance.sectionData = this.certificates[index];
			modal.componentInstance.isEdit = true;
		}
		modal.result.then(({ certificate, isEdit }) => {
			if (isEdit && isNotNullable(index) && index !== undefined && this.certificates?.[index]) {
				this.certificates[index] = certificate;
			} else {
				this.certificates.push(certificate);
			}
		});
	}

	checkCountryAndNationality(): void {
		if (this.citizenVisaStatusObj && this.form.value.nationality === this.form.value.current_country_of_residence) {
			this.form.get('visa_status')?.patchValue(this.citizenVisaStatusObj._id);
			this.form.get('visa_status')?.disable();
			const visaStatusInput = this.schemas.find(schema => schema.key === 'visa_status');
			if (visaStatusInput) {
				this.setupFieldCurrentOption(visaStatusInput, this.citizenVisaStatusObj as any);
			}
		} else {
			this.form.get('visa_status')?.enable();
		}
	}

	certificateDeleted($event: { index: number }): void {
		this.certificates.splice($event.index, 1);
	}
}
