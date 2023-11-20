import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { CountriesAndCitiesService } from '../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AgencyService } from '../services/agency.service';
import { Agency } from '@shared/models/agency.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ListService } from '../../admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants/inputs';

import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-submit-agency-modal',
	templateUrl: './submit-agency-modal.component.html',
	styleUrls: ['./submit-agency-modal.component.scss'],
})
export class SubmitAgencyModalComponent implements OnInit {
	@Input() agency!: Agency;
	@Input() websiteSettings!: WebsiteSettings;
	modalSchema: ModalWrapper = {
		submitLabel: 'others.add',
		size: 'lg',
		isSubmitButtonShown: true,
	};
	isSubmitButtonDisabled = false;
	formGroup!: FormGroup;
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
		label: 'agency.country',
		config: {
			hideTopLabel: false,
			isSearchable: true,
		},
		validation: { required: true },
	});
	city: InputBase<string> = new Dropdown({
		key: 'city',
		label: 'agency.city',
		config: {
			hideTopLabel: false,
			isSearchable: true,
		},
		options: [],
		validation: { required: true },
	});
	action = 'create';
	selectedCountryId = '';

	constructor(
		private countriesAndCitiesService: CountriesAndCitiesService,
		private inputsGenerator: InputsGeneratorService,
		public activeModal: NgbActiveModal,
		private agencyService: AgencyService,
		private ref: ChangeDetectorRef,
		private listService: ListService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.getCountriesList();
		if (this.agency) {
			this.action = 'update';
			this.modalSchema.title = 'settings.dropdown_values.update';
			this.modalSchema.submitLabel = 'others.update';
			this.fillFormValues();
			if (this.email.config) {
				this.email.config.isDisabled = true;
			}
		} else {
			this.modalSchema.title = this.translateService.instant(
				'settings.dropdown_values.create_new_dropdown_value',
				{
					dropdown_value: this.translateService.instant('agency.agency'),
				},
			);
			this.initializeForm();
			if (this.websiteSettings) {
				this.setDefaultValues(this.websiteSettings);
			}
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
		this.name.value = this.agency.name;
		this.firstName.value = this.agency.first_name;
		this.lastName.value = this.agency.last_name;
		this.email.value = this.agency.email;
		this.phoneNumber.value = this.agency.phone_number;
		this.country.value = this.agency.country._id;
		this.city.value = this.agency.city._id;

		// to populate country if selected not in countries page
		if (this.country.config) {
			this.country.config.currentOption = {
				id: this.agency ? 0 : -1,
				key: this.agency?.country._id,
				value: this.agency?.country.job_post,
			};
		}
		// to populate city if selected not in cities page
		if (this.city.config) {
			this.city.config.currentOption = {
				id: this.agency ? 0 : -1,
				key: this.agency?.city._id,
				value: this.agency?.city.job_post,
			};
		}

		this.initializeForm();
		this.ref.detectChanges();
		this.formGroup.patchValue({ phone_number: this.agency.phone_number });
	}

	getCountriesList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.countries,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe((data: any) => {
				this.country.options = this.agencyService.fillDropDownOption(data.docs);
			});
	}

	// update city list on countries change
	countryChanged($event: any): void {
		if ($event.id) {
			this.selectedCountryId = $event.id;
			// reset city
			this.formGroup.controls.city.patchValue([]);
			this.getCitiesList();
		}
	}

	countryCleared(): void {
		this.formGroup.controls.city.patchValue([]);
		this.city.options = [];
		this.getCountriesList();
	}

	getCitiesList(searchQuery: any = ''): void {
		if (this.selectedCountryId) {
			this.countriesAndCitiesService
				.getCitiesList(
					this.selectedCountryId,
					{ name: searchQuery?.data?.term },
					DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
				)
				.subscribe((data: any) => {
					this.fillDropDownOptions(data.docs, 'city');
				});
		}
	}

	fillDropDownOptions(list: any, dropDown: string): void {
		this[dropDown].options = this.agencyService.fillDropDownOption(list);
	}

	setDefaultValues(websiteSettings: WebsiteSettings): void {
		if (websiteSettings.default_values && websiteSettings.default_values.job_post_country_of_residence) {
			this.country.value = websiteSettings.default_values.job_post_country_of_residence._id;
			this.selectedCountryId = websiteSettings.default_values.job_post_country_of_residence._id;
			this.getCitiesList();
			// to populate country if selected not in countries page
			if (this.country.config) {
				this.country.config.currentOption = {
					id: -1,
					key: websiteSettings.default_values.job_post_country_of_residence._id,
					value: websiteSettings.default_values.job_post_country_of_residence.job_post,
				};
				// to detect currentOption change
				this.country = { ...this.country };
			}
		}
	}

	createOrUpdateAgency(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.isSubmitButtonDisabled = true;
		}
		if (this.action === 'create') {
			this.agencyService.addNewAgency(this.formGroup.value).subscribe(
				() => {
					this.isSubmitButtonDisabled = false;
					this.toastService.show(this.translateService.instant('agency.agency_added_successfully'), {
						classname: 'bg-success text-light',
					});
					this.activeModal.close();
				},
				() => (this.isSubmitButtonDisabled = false),
			);
			this.modalSchema = { ...this.modalSchema, isSubmitButtonDisabled: false, isCloseButtonShown: true };
		} else if (this.agency) {
			this.agencyService.updateAgency(this.formGroup.value, this.agency._id).subscribe(
				() => {
					this.isSubmitButtonDisabled = false;
					this.toastService.show(this.translateService.instant('agency.agency_updated_successfully'), {
						classname: 'bg-success text-light',
					});
					this.activeModal.close();
				},
				() => (this.isSubmitButtonDisabled = false),
			);
		}
	}
}
