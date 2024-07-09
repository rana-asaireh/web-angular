import { CountriesAndCitiesService } from '../../../../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FillFieldsService } from '../../services/fill-fields.service';
import { ListService } from '../../../../../admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import {
	DOC_EXTENSIONS,
	DROPDOWN_VALUES_SECTION_TYPES,
	IMAGE_EXTENSIONS,
	PDF_EXTENSIONS,
	VIDEO_EXTENSIONS,
} from '@shared/constants/inputs';
import { NAME_REGEX } from '@shared/constants/regex';

@Component({
	selector: 'hyr-general-information-form',
	templateUrl: './general-information-form.component.html',
	styleUrls: ['./general-information-form.component.scss'],
})
export class GeneralInformationFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() fields: any;
	@Input() sectionFormData: any;
	cv: InputBase<string> = new FileUpload({
		key: 'cv',
		label: '',
		value: '',
		validation: { required: true },
		config: {
			hideTopLabel: true,
			accept: '.pdf,.doc,.docx',
			extensions: [...PDF_EXTENSIONS, ...DOC_EXTENSIONS],
			icon: 'upload_file',
			classes: 'text-primary fs-40',
			bg: '#ffffff',
			mainHint: 'job_seeker.cv',
			fileMaxSize: 3,
			showPreviewContainer: true,
		},
	});
	firstName: InputBase<string> = new TextBox({
		key: 'first_name',
		value: '',
		type: 'text',
		label: 'job_seeker.first_name',
		placeholder: 'job_seeker.first_name',
		config: {
			custom_hint: 'job_seeker.name_hint',
		},
		validation: {
			required: true,
			pattern: NAME_REGEX,
			min: 2,
			max: 50,
		},
	});
	middleName: InputBase<string> = new TextBox({
		key: 'middle_name',
		value: '',
		type: 'text',
		label: 'job_seeker.middle_name',
		placeholder: 'job_seeker.middle_name',
		config: {
			custom_hint: 'job_seeker.name_hint',
		},
		validation: { pattern: NAME_REGEX, min: 2, max: 50 },
	});
	lastName: InputBase<string> = new TextBox({
		key: 'last_name',
		value: '',
		type: 'text',
		label: 'job_seeker.last_name',
		placeholder: 'job_seeker.last_name',
		config: {
			custom_hint: 'job_seeker.name_hint',
		},
		validation: {
			required: true,
			pattern: NAME_REGEX,
			min: 2,
			max: 50,
		},
	});
	grandfatherName: InputBase<string> = new TextBox({
		key: 'grandfather_name',
		value: '',
		type: 'text',
		label: 'job_seeker.grandfather_name',
		placeholder: 'job_seeker.grandfather_name',
		config: {
			custom_hint: 'job_seeker.name_hint',
		},
		validation: { pattern: NAME_REGEX, min: 2, max: 50 },
	});
	exEmployee: InputBase<string> = new TextBox({
		key: 'employee_id',
		value: '',
		type: 'text',
		label: 'job_seeker.employee_id',
		placeholder: 'job_seeker.employee_id',
		validation: {
			required: false,
		},
	});

	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'others.input.label.email',
		config: {
			hideTopLabel: false,
			isReadOnly: true,
		},
		validation: { required: true },
	});
	mobileNumber: InputBase<string> = new PhoneInput({
		key: 'mobile_number',
		type: 'phone-input',
		label: 'others.input.label.mobile',
		config: {
			hideTopLabel: false,
		},
		value: '',
		validation: { required: true },
	});

	country: InputBase<string> = new Dropdown({
		key: 'current_country_of_residence',
		type: 'text',
		label: 'job_seeker.country',
		config: {
			hideTopLabel: false,
			isSearchable: true,
		},
		validation: { required: true },
	});
	city: InputBase<string> = new Dropdown({
		key: 'current_city_of_residence',
		type: 'text',
		label: 'job_seeker.city',
		config: {
			hideTopLabel: false,
			isSearchable: true,
		},
		options: [],
		validation: { required: true },
	});
	summary: InputBase<string> = new TextArea({
		key: 'summary',
		label: 'job_seeker.summary',
		config: {
			rows: 5,
		},
		validation: { required: true },
	});
	profilePhoto: InputBase<string> = new FileUpload({
		key: 'profile_picture',
		label: '',
		value: '',
		config: {
			hideTopLabel: true,
			accept: 'image/*',
			extensions: IMAGE_EXTENSIONS,
			icon: 'portrait',
			classes: 'text-primary fs-40',
			bg: '#ffffff',
			mainHint: 'job_seeker.profile_picture',
			fileMaxSize: 3,
			showPreviewContainer: true,
		},
	});
	profileVideo: InputBase<string> = new FileUpload({
		key: 'profile_video',
		label: '',
		value: '',
		config: {
			hideTopLabel: true,
			accept: 'video/*',
			extensions: VIDEO_EXTENSIONS,
			icon: 'ondemand_video',
			classes: 'text-primary fs-40 lg-thumb',
			bg: '#ffffff',
			mainHint: 'job_seeker.elevator_video',
			fileMaxSize: 5,
			showPreviewContainer: true,
		},
	});
	constructor(
		private fb: FormBuilder,
		private inputsGenerator: InputsGeneratorService,
		private ref: ChangeDetectorRef,
		private countriesService: CountriesAndCitiesService,
		private listService: ListService,
		private fillFieldsService: FillFieldsService,
	) {}

	ngOnInit(): void {
		this.initializeForm();
	}
	initializeForm(): void {
		this.getCountriesList();
		this.formGroup.addControl(
			'general_information',
			this.fb.group({
				cv: this.inputsGenerator.generateFormControl(this.cv),
				summary: this.inputsGenerator.generateFormControl(this.summary),
				first_name: this.inputsGenerator.generateFormControl(this.firstName),
				middle_name: this.inputsGenerator.generateFormControl(this.middleName),
				grandfather_name: this.inputsGenerator.generateFormControl(this.grandfatherName),
				last_name: this.inputsGenerator.generateFormControl(this.lastName),
				current_city_of_residence: this.inputsGenerator.generateFormControl(this.city),
				current_country_of_residence: this.inputsGenerator.generateFormControl(this.country),
				mobile_number: this.inputsGenerator.generateFormControl(this.mobileNumber),
				email: this.inputsGenerator.generateFormControl(this.email),
				visual_information: this.inputsGenerator.generateFormGroup([this.profilePhoto, this.profileVideo]),
				employee_id: this.inputsGenerator.generateFormControl(this.exEmployee),
			}),
		);
		this.ref.detectChanges();
		this.fillFormValues();
	}
	// get general information form group control
	get generalInformationForm(): FormGroup {
		return this.formGroup.get('general_information') as FormGroup;
	}

	get visualInformation(): FormGroup {
		return this.generalInformationForm.controls.visual_information as FormGroup;
	}

	get profilePictureControl(): FormControl {
		return this.visualInformation.controls.profile_picture as FormControl;
	}

	get profileVideoControl(): FormControl {
		return this.visualInformation.controls.profile_video as FormControl;
	}
	get getSelectedCountry(): FormControl {
		return this.generalInformationForm.controls.current_country_of_residence as FormControl;
	}

	getCountriesList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.countries,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillFieldsService.fillDropDownValues(this.country, this.sectionFormData, data.docs);
			});
	}
	getCititesList(countryId: string, searchQuery: any = '', keepSelected = true): void {
		if (!countryId) {
			return;
		}
		this.countriesService
			.getCitiesList(countryId, { name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.fillFieldsService.fillDropDownValues(this.city, this.sectionFormData, data.docs, keepSelected);
			});
	}

	countryChanged(event: any): void {
		this.generalInformationForm.get('current_city_of_residence')?.patchValue('');
		if (event.id) {
			this.getCititesList(event.id, null, false);
		}
	}

	fillFormValues(): void {
		const profilePictureKey = 'profile_picture';
		const profileVideoKey = 'profile_video';
		const cvKey = 'cv';

		if (this.sectionFormData) {
			const data: any[] = [];
			this.sectionFormData.forEach((item: any) => {
				if (this.generalInformationForm.controls[item.name]) {
					if (item.value instanceof Object) {
						data[item.name] = item.value._id;
					} else {
						data[item.name] = item.value;
					}
				}
				if (item.name === 'cvs') {
					data[cvKey] =
						item.value?.find((cv: any) => cv.default === true)?.file || item.value?.slice(-1)[0]?.file;
				}
				if (item.name === 'profile_picture') {
					data[profilePictureKey] = item.value;
				}
				if (item.name === 'profile_video') {
					data[profileVideoKey] = item.value;
				}
			});
			const countryKey = 'current_country_of_residence';
			this.getCititesList(data[countryKey]);
			this.generalInformationForm.patchValue(data);
			this.profilePictureControl.patchValue(data[profilePictureKey]);
			this.profilePhoto.value = data[profilePictureKey];
			this.profilePhoto = { ...this.profilePhoto };
			this.profileVideoControl.patchValue(data[profileVideoKey]);
			this.profileVideo.value = data[profileVideoKey];
			this.profileVideo = { ...this.profileVideo };
			this.cv.value = data[cvKey];
			this.cv = { ...this.cv };
		}
	}

	// on upload file success get file name
	photoUpdated(data: any): void {
		this.profilePhoto.value = data.uploadResponse.file_key;
		this.profilePictureControl.patchValue(this.profilePhoto.value);
	}

	// on upload file success get file name
	videoUpdated(data: any): void {
		this.profileVideo.value = data.uploadResponse.file_key;
		this.profileVideoControl.patchValue(this.profileVideo.value);
	}
}
