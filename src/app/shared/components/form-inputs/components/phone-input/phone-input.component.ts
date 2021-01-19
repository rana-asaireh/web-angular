import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { SearchCountryField, TooltipLabel, CountryISO, PhoneNumberFormat, ɵb } from 'ngx-intl-tel-input';
import { InputBase } from '../../input-base';

@Component({
	selector: 'hyr-phone-input',
	templateUrl: './phone-input.component.html',
	styleUrls: ['./phone-input.component.scss'],
})
export class PhoneInputComponent implements OnInit {
	separateDialCode = true;
	SearchCountryField = SearchCountryField;
	TooltipLabel = TooltipLabel;
	CountryISO = CountryISO;
	PhoneNumberFormat = PhoneNumberFormat;
	preferredCountries: CountryISO[] = [CountryISO.UnitedArabEmirates, CountryISO.UnitedKingdom];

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
	ngOnInit(): void {
	}

	ngOnChanges(): void {
	}

	keyup = (event: any) => {
		this.inputUpdated.emit(event);
	};
}
