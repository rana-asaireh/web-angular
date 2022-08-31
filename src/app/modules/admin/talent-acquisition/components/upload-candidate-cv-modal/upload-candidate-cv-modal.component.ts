import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { Gender } from '@shared/models/genders.model';
import { CountriesAndCitiesService } from '../../../dropdown-values/countries-and-cities/countries-and-cities.service';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';
import { ListService } from '../../../dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import {
	DOC_EXTENSIONS,
	DROPDOWN_VALUES_SECTION_TYPES,
	IMAGE_EXTENSIONS,
	PDF_EXTENSIONS,
} from '@shared/constants/inputs';

@Component({
	selector: 'hyr-upload-candidate-cv-modal',
	templateUrl: './upload-candidate-cv-modal.component.html',
	styleUrls: ['./upload-candidate-cv-modal.component.scss'],
})
export class UploadCandidateCvModalComponent implements OnInit {
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private talentAcquisitionService: TalentAcquisitionService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private listService: ListService,
	) {}

	@Input() formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	gendersList: Gender[] = [];
	firstName: InputBase<string> = new TextBox({
		key: 'first_name',
		value: '',
		label: 'job_seeker.first_name',
		placeholder: 'job_seeker.first_name',
		validation: {
			required: true,
		},
	});
	lastName: InputBase<string> = new TextBox({
		key: 'last_name',
		value: '',
		label: 'job_seeker.last_name',
		placeholder: 'job_seeker.last_name',
		validation: {
			required: true,
		},
	});
	title: InputBase<string> = new TextBox({
		key: 'job_title',
		value: '',
		label: 'job_seeker.title',
		placeholder: 'job_seeker.title',
		validation: {
			required: true,
		},
	});
	experience: InputBase<string> = new Dropdown({
		key: 'sector_experience',
		label: 'job_seeker.experience',
		config: {
			hideTopLabel: false,
			isSearchable: true,
		},
		validation: { required: true },
	});
	gender: InputBase<string> = new Dropdown({
		key: 'gender',
		label: 'job_seeker.gender',
		config: {
			hideTopLabel: false,
		},
		validation: { required: true },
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
		label: 'country',
		config: {
			hideTopLabel: false,
			isSearchable: true,
		},
		validation: { required: true },
	});
	city: InputBase<string> = new Dropdown({
		key: 'current_city_of_residence',
		label: 'city',
		config: {
			hideTopLabel: false,
		},
		options: [],
		validation: { required: true },
	});
	photo: InputBase<string> = new FileUpload({
		key: 'profile_picture',
		label: '',
		value: '',
		config: {
			hideTopLabel: true,
			showPreviewContainer: true,
			accept: 'image/*',
			extensions: IMAGE_EXTENSIONS,
			icon: 'portrait',
			classes: 'text-primary fs-40',
			mainHint: 'job_seeker.profile_picture',
			subHint: 'job_seeker.maximum_upload_3_mb',
			fileMaxSize: 3,
		},
	});
	cv: InputBase<string> = new FileUpload({
		key: 'cv',
		label: '',
		value: '',
		config: {
			hideTopLabel: true,
			accept: '.pdf,.doc,.docx',
			extensions: [...PDF_EXTENSIONS, ...DOC_EXTENSIONS],
			icon: 'upload_file',
			classes: 'text-primary fs-40',
			mainHint: 'job_seeker.cv',
			subHint: 'job_seeker.maximum_upload_3_mb',
			fileMaxSize: 3,
		},
	});
	ngOnInit(): void {
		this.initializeForm();
		this.getSectorsList();
		this.getCountriesList();
		this.getGendersList();
	}

	initializeForm(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([
			this.firstName,
			this.lastName,
			this.email,
			this.mobileNumber,
			this.title,
			this.experience,
			this.city,
			this.country,
			this.gender,
			this.photo,
			this.cv,
		]);
	}

	getSectorsList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.sectors,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillDropDownOptions(data.docs, 'experience');
			});
	}

	getGendersList(): void {
		this.listService
			.getList(apiPaths.admin.dropdownValues.genders, {}, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.gendersList = data.docs;
				this.fillDropDownOptions(this.gendersList, 'gender');
			});
	}

	getCountriesList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.countries,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillDropDownOptions(data.docs, 'country');
			});
	}

	// update cities list on country change
	countryChanged($event: any): void {
		if ($event.id) {
			// reset cities
			this.formGroup.controls.current_city_of_residence.patchValue([]);
			this.getCitiesList($event.id);
		}
	}

	getCitiesList(selectedCountryId: string, searchQuery: any = ''): void {
		this.countriesAndCitiesService
			.getCitiesList(
				selectedCountryId,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillDropDownOptions(data.docs, 'city');
			});
	}

	fillDropDownOptions(list: any, dropDown: string): void {
		this[dropDown].options = this.talentAcquisitionService.fillDropDownOption(list);
	}
}
