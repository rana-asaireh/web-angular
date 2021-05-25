import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { CountriesAndCitiesService } from '../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AgencyService } from '../agency.service';

@Component({
	selector: 'hyr-add-agency-modal',
	templateUrl: './add-agency-modal.component.html',
	styleUrls: ['./add-agency-modal.component.scss'],
})
export class AddAgencyModalComponent implements OnInit {
	@Input() agencyId = '';
	formGroup: FormGroup = new FormGroup({});
	name: InputBase<string> = new TextBox({
		key: 'name',
		value: '',
		label: 'agency.agency_name',
		placeholder: 'agency.agency_name',
		validation: {
			required: true,
		},
	});
	firstName: InputBase<string> = new TextBox({
		key: 'first_name',
		value: '',
		label: 'agency.first_name',
		placeholder: 'agency.first_name',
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
	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'others.input.label.email',
		config: {
			hideTopLabel: false,
		},
		validation: { required: true },
	});
	phoneNumber: InputBase<string> = new PhoneInput({
		key: 'phone_number',
		type: 'phone-input',
		label: 'others.input.label.mobile',
		config: {
			hideTopLabel: false,
		},
		value: '',
		validation: { required: true },
	});
	country: InputBase<string> = new Dropdown({
		key: 'country',
		label: 'country',
		config: {
			hideTopLabel: false,
			isSearchable: true,
		},
		validation: { required: true },
	});
	city: InputBase<string> = new Dropdown({
		key: 'city',
		label: 'city',
		config: {
			hideTopLabel: false,
		},
		options: [],
		validation: { required: true },
	});

	constructor(
		private countriesAndCitiesService: CountriesAndCitiesService,
		private inputsGenerator: InputsGeneratorService,
		public activeModal: NgbActiveModal,
		private agencyService: AgencyService,
	) {}

	ngOnInit(): void {
		this.getCountriesList();
		console.log(this.agencyId);
		if (this.agencyId) {
			this.fillFormValues();
		} else {
			this.initializeForm();
		}
	}

	initializeForm(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([
			this.firstName,
			this.lastName,
			this.email,
			this.phoneNumber,
			this.name,
			this.city,
			this.country,
		]);
	}

	fillFormValues(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([
			{
				...this.firstName,
				config: {},
			},
			this.lastName,
			this.email,
			this.phoneNumber,
			this.name,
			this.city,
			this.country,
		]);
	}

	getCountriesList(searchQuery: any = ''): void {
		this.countriesAndCitiesService
			.getCountriesList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				console.log(data.docs);
				this.fillDropDownOptions(data.docs, 'country');
			});
	}

	// update city list on countries change
	countryChanged($event: any): void {
		if ($event.id) {
			console.log(this.formGroup);
			// reset city
			this.formGroup.controls.city.patchValue([]);
			this.getCitiesList($event.id);
		}
	}

	countryCleared(): void {
		console.log(this.formGroup.controls);
		this.formGroup.controls.city.patchValue([]);
		this.city.options = [];
		this.getCountriesList();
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
		this.agencyService.fillDropDownOption(list).then((arrayList: any) => {
			this[dropDown].options = arrayList;
		});
	}
}
