import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CountryISO } from 'ngx-intl-tel-input';
import { PhoneCountriesISO, PHONE_INPUT_INITIALS } from '@shared/constants';
import { InputBase } from '../../input-base';
@Component({
	selector: 'hyr-phone-input',
	templateUrl: './phone-input.component.html',
	styleUrls: ['./phone-input.component.scss'],
})
export class PhoneInputComponent implements OnInit {
	separateDialCode = PHONE_INPUT_INITIALS.separateDialCode;
	preferredCountries: CountryISO[] = PHONE_INPUT_INITIALS.preferredCountries;
	searchCountryField = PHONE_INPUT_INITIALS.searchCountryField;
	selectFirstCountry = PHONE_INPUT_INITIALS.selectFirstCountry;
	selectedCountryISO = PHONE_INPUT_INITIALS.selectedCountryISO;
	tooltipField = PHONE_INPUT_INITIALS.tooltipField;
	phoneValidation = PHONE_INPUT_INITIALS.phoneValidation;
	numberFormat = PHONE_INPUT_INITIALS.numberFormat;
	enableAutoCountrySelect = PHONE_INPUT_INITIALS.enableAutoCountrySelect;
	enablePlaceholder = PHONE_INPUT_INITIALS.enablePlaceholder;
	searchCountryFlag = PHONE_INPUT_INITIALS.searchCountryFlag;
	allowedCountries = PhoneCountriesISO;
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();

	constructor() {
		this.input = {
			value: '',
			controlType: '',
			key: '',
			label: '',
			validation: {},
			type: '',
			options: [],
			config: {},
			placeholder: '',
		};
	}
	ngOnInit(): void {}

	keyup = (event: any) => {
		this.inputUpdated.emit(event);
	};
}
