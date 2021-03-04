import { CountriesAndCitiesService } from './../../../../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { Country } from '@shared/models/profile.model';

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
		config: {
			hideTopLabel: true,
			accept: 'pdf/*',
			icon: 'upload_file',
			classes: 'text-primary fs-40',
			bg: '#ffffff',
			mainHint: 'job_seeker.cv',
			subHint: 'job_seeker.maximum_upload_3_mb',
			fileMaxSize: 3,
		},
	});
	firstName: InputBase<string> = new TextBox({
		key: 'first_name',
		value: '',
		type: 'text',
		label: 'job_seeker.first_name',
		placeholder: 'job_seeker.first_name',
		validation: {
			required: true,
		},
	});
	lastName: InputBase<string> = new TextBox({
		key: 'last_name',
		value: '',
		type: 'text',
		label: 'job_seeker.last_name',
		placeholder: 'job_seeker.last_name',
		validation: {
			required: true,
		},
	});

	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'others.input.label.email',
		config: {
			hideTopLabel: false,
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
		label: 'country',
		config: {
			hideTopLabel: false,
			isSearchable: true,
		},
		options: [
			{
				id: 1,
				key: 'ksa',
				value: 'KSA',
			},
		],
		validation: { required: true },
	});
	city: InputBase<string> = new Dropdown({
		key: 'current_city_of_residence',
		type: 'text',
		label: 'city',
		config: {
			hideTopLabel: false,
		},
		options: [
			{
				id: 1,
				key: 'jeddah',
				value: 'Jeddah',
			},
		],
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
	constructor(
		private fb: FormBuilder,
		private inputsGenerator: InputsGeneratorService,
		private ref: ChangeDetectorRef,
		private countriesService: CountriesAndCitiesService,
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
				last_name: this.inputsGenerator.generateFormControl(this.lastName),
				current_city_of_residence: this.inputsGenerator.generateFormControl(this.city),
				current_country_of_residence: this.inputsGenerator.generateFormControl(this.country),
				mobile_number: this.inputsGenerator.generateFormControl(this.mobileNumber),
				email: this.inputsGenerator.generateFormControl(this.email),
			}),
		);
		this.ref.detectChanges();
		this.fillFormValues();
	}
	// get general information form group control
	get generalInformationForm(): FormGroup {
		return this.formGroup.get('general_information') as FormGroup;
	}

	getCountriesList(searchQuery: any = ''): void {
		this.countriesService
			.getCountriesList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.country.options = data.docs.map((item: Country, index: number) => {
					return {
						id: index,
						value: item.job_seeker,
						key: item._id,
					};
				});
			});
	}
	getCititesList(countryId: string): void {
		this.countriesService
			.getCitiesList(countryId, {}, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.city.options = data.docs.map((item: Country, index: number) => {
					return {
						id: index,
						value: item.job_seeker,
						key: item._id,
					};
				});
			});
	}

	countryChanged(event: any): void {
		this.generalInformationForm.get('current_city_of_residence')?.patchValue('');
		this.getCititesList(event.id);
	}

	fillFormValues(): void {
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
					const cvKey = 'cv';
					data[cvKey] = item.value.find((cv: any) => cv.default === true).file;
				}
			});
			const countryKey = 'current_country_of_residence';
			this.getCititesList(data[countryKey]);
			this.generalInformationForm.patchValue(data);
		}
	}
}
