import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { SearchCountryField, TooltipLabel, CountryISO, PhoneNumberFormat } from 'ngx-intl-tel-input';
import { PHONE_INPUT_INITIALS } from 'src/app/shared/constants';
import { InputBase } from '../../input-base';
@Component({
	selector: 'hyr-phone-input',
	templateUrl: './phone-input.component.html',
	styleUrls: ['./phone-input.component.scss'],
})
export class PhoneInputComponent implements OnInit {
	separateDialCode = PHONE_INPUT_INITIALS.separateDialCode;
	SearchCountryField = PHONE_INPUT_INITIALS.SearchCountryField;
	TooltipLabel = PHONE_INPUT_INITIALS.TooltipLabel;
	CountryISO = PHONE_INPUT_INITIALS.CountryISO;
	PhoneNumberFormat = PHONE_INPUT_INITIALS.PhoneNumberFormat;
	preferredCountries: CountryISO[] = PHONE_INPUT_INITIALS.preferredCountries;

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
		};
	}

	ngOnInit(): void {}

	keyup = (event: any) => {
		this.inputUpdated.emit(event);
	};
}
