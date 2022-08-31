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
import { Gender } from '@shared/models/genders.model';
import { CountriesAndCitiesService } from '../../../../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { generateDateObject } from '@shared/utilities/dates';
import { CompleteRegistrationFormService } from '../../../services/complete-registration-form.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { VisaStatus } from '@shared/models/visa-status.model';
import { ListService } from '../../../../../admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES_SECTION_TYPES, VISA_STATUSES_KEYS } from '@shared/constants/inputs';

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
	@Output() nationalityChanged = new EventEmitter<any>();
	@Input() selectedCountryId = '';
	@Input() selectedNationalityId = '';
	@Input() websiteSettings!: WebsiteSettings;
	fieldName = '';
	visaStatuses: VisaStatus[] = [];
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
		private listService: ListService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private ref: ChangeDetectorRef,
		private completeRegistrationFormService: CompleteRegistrationFormService,
	) {}

	ngOnInit(): void {}

	ngOnChanges(changes: SimpleChanges): void {
		Promise.resolve().then(() => {
			// update cities when change selected country
			if (changes?.selectedCountryId && this.fieldName === 'current_city_of_residence') {
				// reset cities
				this.getCitiesList(changes?.selectedCountryId?.previousValue);

				if (changes?.selectedCountryId?.previousValue) {
					this.formGroup.controls[this.fieldName].patchValue(null);
				}
			}

			// if country = nationality then this is citizen
			if (this.fieldName === 'visa_status') {
				this.getVisaStatusesList().then((data: VisaStatus[]) => {
					const visaStatusId = data.find((visaStatus: VisaStatus) => {
						return visaStatus.key === VISA_STATUSES_KEYS.CITIZEN;
					})?._id;

					if (
						(this.selectedCountryId || this.formGroup.value.current_country_of_residence) &&
						(this.selectedNationalityId || this.formGroup.value.nationality) &&
						(this.selectedCountryId === this.selectedNationalityId ||
							this.formGroup.value.nationality === this.formGroup.value.current_country_of_residence) &&
						visaStatusId
					) {
						this.formGroup.controls[this.fieldName].patchValue(visaStatusId);
						this.formGroup.controls[this.fieldName].disable();
					} else if (
						!this.selectedCountryId ||
						!this.selectedNationalityId ||
						this.selectedCountryId !== this.selectedNationalityId
					) {
						this.formGroup.controls[this.fieldName].enable();
						// clear the visa status input only if the selected value is citizen
						if (this.formGroup.controls[this.fieldName].value === visaStatusId) {
							this.formGroup.controls[this.fieldName].reset();
						}
					}
				});
			}

			if (changes?.field?.currentValue.name) {
				this.fieldName = changes.field.currentValue.name;
				this.inputSchema = this.singleRegistrationFieldService.generateInputFieldSchema(
					this.fieldName,
					this.field.validations,
					this.websiteSettings,
				);
				if (this.formGroup.controls[this.fieldName]) {
					this.formGroup.removeControl(this.fieldName);
				}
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
				} else if (changes.field.currentValue.name === 'email') {
					this.inputSchema.config = { isReadOnly: true };
				} else if (
					changes.field.currentValue.name === 'current_city_of_residence' &&
					this.websiteSettings?.default_values?.jobseeker_country_of_residence
				) {
					this.countryChanged.emit(this.websiteSettings.default_values.jobseeker_country_of_residence._id);
				}
			}

			// filling form data
			if (changes?.sectionFormData?.currentValue) {
				if (this.formGroup.controls[this.fieldName]) {
					this.ref.detectChanges();
					if (this.completeRegistrationFormService.getFieldValue(this.fieldName, this.sectionFormData)) {
						if (
							this.inputSchema.type === 'dropdown' &&
							this.completeRegistrationFormService.getFieldValue(this.fieldName, this.sectionFormData)
								?._id
						) {
							this.inputSchema.options?.push({
								id: this.inputSchema?.options.length,
								key: this.completeRegistrationFormService.getFieldValue(
									this.fieldName,
									this.sectionFormData,
								)?._id,
								value: this.completeRegistrationFormService.getFieldValue(
									this.fieldName,
									this.sectionFormData,
								)?.job_seeker,
							});

							if (changes.field.currentValue.name === 'current_country_of_residence') {
								this.dropDownChanged({
									input: { key: 'current_country_of_residence' },
									id: this.completeRegistrationFormService.getFieldValue(
										this.fieldName,
										this.sectionFormData,
									)?._id,
								});
							}

							this.formGroup.controls[this.fieldName].patchValue(
								this.completeRegistrationFormService.getFieldValue(this.fieldName, this.sectionFormData)
									._id,
							);
						} else if (this.inputSchema.type === 'date') {
							this.formGroup.controls[this.fieldName].patchValue(
								generateDateObject(
									this.completeRegistrationFormService.getFieldValue(
										this.fieldName,
										this.sectionFormData,
									),
								),
							);
						} else {
							this.formGroup.controls[this.fieldName].patchValue(
								this.completeRegistrationFormService.getFieldValue(
									this.fieldName,
									this.sectionFormData,
								),
							);
						}
					}
				}
			}
		});
	}

	getCountriesList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.countries,
				{ name: searchQuery.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillDropDownOptions(data.docs);
			});
	}

	fillDropDownOptions(list: any): void {
		this.completeRegistrationFormService.fillDropDownOption(list).then((arrayList: any) => {
			this.inputSchema.options = arrayList;
		});
	}

	getCitiesList(searchQuery: any = ''): void {
		if (this.selectedCountryId) {
			this.countriesAndCitiesService
				.getCitiesList(
					this.selectedCountryId,
					{ name: searchQuery.term },
					DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
				)
				.subscribe((data: any) => {
					this.fillDropDownOptions(data.docs);
				});
		}
	}

	getGendersList(): void {
		this.listService
			.getList(apiPaths.admin.dropdownValues.genders, {}, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.gendersList = data.docs;
				this.fillDropDownOptions(this.gendersList);
			});
	}

	getVisaStatusesList(): Promise<any> {
		return new Promise(resolve => {
			this.listService
				.getList(apiPaths.admin.dropdownValues.visaStatuses, {}, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
				.subscribe((data: any) => {
					if (
						this.selectedCountryId &&
						this.selectedNationalityId &&
						this.selectedCountryId !== this.selectedNationalityId
					) {
						const citizenVisaStatusKeyIndex = data?.docs.findIndex(
							(doc: { job_seeker: string }) => doc.job_seeker === VISA_STATUSES_KEYS.CITIZEN,
						);
						data.docs.splice(citizenVisaStatusKeyIndex, 1);
					}
					this.fillDropDownOptions(data.docs);
					resolve(data.docs);
				});
		});
	}

	getMaritalStatuses(): void {
		this.listService
			.getList(apiPaths.admin.dropdownValues.maritalStatuses, {}, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.fillDropDownOptions(data.docs);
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
		} else if (event.input.key === 'nationality') {
			this.nationalityChanged.emit(event.id);
		}
	}

	// on list cleared  reset the search items list
	dropDownCleared(event: any): void {
		switch (event.input.key) {
			case 'current_country_of_residence':
				this.getCountriesList();
				break;
			case 'current_city_of_residence':
				this.getCitiesList();
				break;
			case 'nationality':
				this.getCountriesList();
				break;
		}
	}
}
