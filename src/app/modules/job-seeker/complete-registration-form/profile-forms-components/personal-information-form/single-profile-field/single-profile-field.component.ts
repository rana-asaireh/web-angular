import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
} from '@angular/core';
import { SingleProfileFieldService } from './single-profile-field.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { GendersService } from '../../../../../admin/dropdown-values/genders/genders.service';
import { Gender } from '@shared/models/genders.model';
import { MaritalStatusesService } from '../../../../../admin/dropdown-values/marital-status/marital-statuses.service';
import { CountriesAndCitiesService } from '../../../../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { VisaStatusesService } from '../../../../../admin/dropdown-values/visa-status/visa-statuses.service';
import { Country } from '@shared/models/countries-and-cities.model';
import { VisaStatus } from '@shared/models/visa-status.model';
import { MaritalStatus } from '@shared/models/marital.model';
import { generateDateObject } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-single-profile-field',
	templateUrl: './single-profile-field.component.html',
	styleUrls: ['./single-profile-field.component.scss'],
})
export class SingleProfileFieldComponent implements OnInit, OnChanges {
	gendersList: Gender[] = [];
	@Input() field: any;
	@Input() sectionFormData: any;
	@Input() formGroup: FormGroup = new FormGroup({});
	@Output() countryChanged = new EventEmitter<any>();
	@Input() selectedCountryId = '';
	fieldName = '';
	inputSchema: InputBase = {
		value: '',
		controlType: '',
		key: '',
		label: '',
		placeholder: '',
		validation: {},
		type: '',
		options: [],
		config: {
			isDisabled: false,
		},
	};

	constructor(
		private singleRegistrationFieldService: SingleProfileFieldService,
		private inputsGenerator: InputsGeneratorService,
		private gendersService: GendersService,
		private maritalStatusesService: MaritalStatusesService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private visaStatusesService: VisaStatusesService,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {}

	ngOnChanges(changes: SimpleChanges): void {
		console.log(changes.field.currentValue.name);
		// update cities when change selected country
		if (changes?.selectedCountryId?.currentValue && this.fieldName === 'current_city_of_residence') {
			this.getCitiesList(changes?.selectedCountryId?.currentValue);
		}

		if (changes?.field?.currentValue.name) {
			this.fieldName = changes.field.currentValue.name;
			this.inputSchema = this.singleRegistrationFieldService.generateInputFieldSchema(this.fieldName);
			this.formGroup.addControl(this.fieldName, this.inputsGenerator.generateFormControl(this.inputSchema));

			// filling dropdowns dynamically
			if (changes.field.currentValue.name === 'current_country_of_residence') {
				this.getCountriesList();
			} else if (changes.field.currentValue.name === 'marital_status') {
				this.getMaritalStatuses();
			} else if (changes.field.currentValue.name === 'gender') {
				this.getGendersList();
			} else if (changes.field.currentValue.name === 'nationality') {
				this.getCountriesList();
			} else if (changes.field.currentValue.name === 'visa_status') {
				this.getVisaStatusesList();
			} else if (changes.field.currentValue.name === 'email' && this.inputSchema) {
				//  this.inputSchema.config.isDisabled  = true;
			}
		}

		// filling form data
		if (changes?.sectionFormData?.currentValue) {
			if (this.formGroup.controls[this.fieldName]) {
				this.ref.detectChanges();
				if (this.getFieldValue(this.fieldName)) {
					if (this.inputSchema.type === 'dropdown' && this.getFieldValue(this.fieldName)?._id) {
						// if selected option not available in response page then push it
						// if (changes.field.currentValue.name === 'current_country_of_residence' ||
						//     changes.field.currentValue.name === 'current_city_of_residence' ||
						//   changes.field.currentValue.name === 'nationality') {
						//
						// }

						this.inputSchema.options?.push({
							id: this.inputSchema?.options.length,
							key: this.getFieldValue(this.fieldName)?._id,
							value: this.getFieldValue(this.fieldName)?.name,
						});

						if (changes.field.currentValue.name === 'current_country_of_residence') {
							this.dropDownChanged({
								input: { key: 'current_country_of_residence' },
								id: this.getFieldValue(this.fieldName)?._id,
							});
						}

						this.formGroup.controls[this.fieldName].patchValue(this.getFieldValue(this.fieldName)._id);
					} else if (this.inputSchema.type === 'date') {
						this.formGroup.controls[this.fieldName].patchValue(
							generateDateObject(this.getFieldValue(this.fieldName)),
						);
					} else {
						this.formGroup.controls[this.fieldName].patchValue(this.getFieldValue(this.fieldName));
					}
				}
			}
		}
	}

	getCountriesList(searchQuery: any = ''): void {
		this.countriesAndCitiesService
			.getCountriesList({ name: searchQuery.term }, 'jobseeker')
			.subscribe((data: any) => {
				this.fillCountriesList(data.docs);
			});
	}

	fillCountriesList(countriesList: Country[]): void {
		this.inputSchema.options = countriesList.map((country, index) => {
			return {
				id: index,
				key: country._id,
				value: country.name,
			};
		});
	}

	getCitiesList(searchQuery: any = ''): void {
		if (this.selectedCountryId) {
			this.countriesAndCitiesService
				.getCitiesList(this.selectedCountryId, { name: searchQuery.term }, 'jobseeker')
				.subscribe((data: any) => {
					this.fillCitiesList(data.docs);
				});
		}
	}

	fillCitiesList(cities: any[]): void {
		this.inputSchema.options = cities.map((city, index) => {
			return {
				id: index,
				key: city._id,
				value: city.name,
			};
		});
	}

	getGendersList(): void {
		this.gendersService.getGendersList({}, 'jobseeker').subscribe((data: any) => {
			this.gendersList = data.docs;
			this.fillGendersList(this.gendersList);
		});
	}

	fillGendersList(gendersList: Gender[]): void {
		this.inputSchema.options = gendersList.map((gender, index) => {
			return {
				id: index,
				key: gender._id,
				value: gender.name,
			};
		});
	}

	getVisaStatusesList(): void {
		this.visaStatusesService.getVisaStatusesList({}, 'jobseeker').subscribe((data: any) => {
			this.fillVisaStatusesList(data.docs);
		});
	}

	fillVisaStatusesList(visaStatuses: VisaStatus[]): void {
		this.inputSchema.options = visaStatuses.map((visa, index) => {
			return {
				id: index,
				key: visa._id,
				value: visa.name,
			};
		});
	}

	getMaritalStatuses(): void {
		this.maritalStatusesService.getMaritalStatusesList({}, 'jobseeker').subscribe((data: any) => {
			this.fillMaritalStatusesList(data.docs);
		});
	}

	fillMaritalStatusesList(martialStatuses: MaritalStatus[]): void {
		this.inputSchema.options = martialStatuses.map((maritalStatus, index) => {
			return {
				id: index,
				key: maritalStatus._id,
				value: maritalStatus.name,
			};
		});
	}

	dropDownSearch(event: any): void {
		if (event.input.key === 'current_country_of_residence' || event.input.key === 'nationality') {
			this.getCountriesList(event.data);
		} else if (event.input.key === 'current_city_of_residence') {
			this.getCitiesList(event.data);
		}
	}

	// update cities list on country change
	dropDownChanged(event: any): void {
		if (event.input.key === 'current_country_of_residence') {
			this.countryChanged.emit(event.id);
		}
	}

	getFieldValue(fieldName: string): any {
		const fieldData = this.sectionFormData.filter((field: any) => field.name === fieldName);

		if (fieldData) {
			return fieldData[0]?.value;
		}
		return '';
	}
}
