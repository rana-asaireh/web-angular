import { CountriesAndCitiesService } from '../../../../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { generateDateObject } from '@shared/utilities/dates';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { Gender, Language, MaritalStatus, Nationality, VisaStatus } from '@shared/models/profile.model';
import { MaritalStatusesService } from 'src/app/modules/admin/dropdown-values/marital-status/marital-statuses.service';
import { GendersService } from 'src/app/modules/admin/dropdown-values/genders/genders.service';
import { VisaStatusesService } from 'src/app/modules/admin/dropdown-values/visa-status/visa-statuses.service';
import { populateDropDownItem } from '@shared/utilities/drop-down-items';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';

@Component({
	selector: 'hyr-profile-personal-information-form',
	templateUrl: './profile-personal-information-form.component.html',
	styleUrls: ['./profile-personal-information-form.component.scss'],
})
export class ProfilePersonalInformationFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() fields: any;
	@Input() sectionFormData: any;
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
		label: 'job_seeker.',
		config: {
			hideTopLabel: true,
			values: [
				{ value: true, label: 'yes' },
				{ value: false, label: 'no' },
			],
		},
	});

	languagesData: any;
	constructor(
		private fb: FormBuilder,
		private inputsGenerator: InputsGeneratorService,
		private ref: ChangeDetectorRef,
		private nationalityService: CountriesAndCitiesService,
		private maritalStatusService: MaritalStatusesService,
		private visaStatusService: VisaStatusesService,
		private genderService: GendersService,
	) {}

	ngOnInit(): void {
		this.initializeForm();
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
			}),
		);
		this.ref.detectChanges();
		this.fillFormValues();
	}

	fillFormValues(): void {
		if (this.sectionFormData) {
			const data: any[] = [];
			this.sectionFormData.forEach((item: any) => {
				if (this.personalInformationForm.controls[item.name]) {
					if (item.value instanceof Object) {
						data[item.name] = item.value._id;
						if (item.name === 'languages') {
							data[item.name] = item.value.map((language: Language) => {
								return language.language.job_seeker;
							});
						}
					} else {
						data[item.name] = item.value;
						if (item.name === 'date_of_birth') {
							data[item.name] = generateDateObject(item.value);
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
		this.nationalityService
			.getCountriesList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.nationality.options = data.docs.map((item: Nationality, index: number) => {
					return populateDropDownItem(item, index);
				});
			});
	}

	getMaritalStatusList(searchQuery: any = ''): void {
		this.maritalStatusService
			.getMaritalStatusesList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.maritalStatus.options = data.docs.map((item: MaritalStatus, index: number) => {
					return populateDropDownItem(item, index);
				});
			});
	}
	getGenderList(searchQuery: any = ''): void {
		this.genderService
			.getGendersList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.gender.options = data.docs.map((item: Gender, index: number) => {
					return populateDropDownItem(item, index);
				});
			});
	}
	getVisaStatus(searchQuery: any = ''): void {
		this.visaStatusService
			.getVisaStatusesList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.visaStatus.options = data.docs.map((item: VisaStatus, index: number) => {
					return populateDropDownItem(item, index);
				});
			});
	}
}
