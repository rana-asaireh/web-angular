import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup, NgForm } from '@angular/forms';
import { PhoneCountriesISO, PHONE_INPUT_INITIALS } from '@shared/constants';
import { InputBase } from '../../input-base';
@Component({
	selector: 'hyr-phone-input',
	templateUrl: './phone-input.component.html',
	styleUrls: ['./phone-input.component.scss'],
})
export class PhoneInputComponent implements OnInit, AfterViewInit {
	separateDialCode = PHONE_INPUT_INITIALS.separateDialCode;
	preferredCountries: any[] = PHONE_INPUT_INITIALS.preferredCountries;
	selectFirstCountry = PHONE_INPUT_INITIALS.selectFirstCountry;
	phoneValidation = PHONE_INPUT_INITIALS.phoneValidation;
	enableAutoCountrySelect = PHONE_INPUT_INITIALS.enableAutoCountrySelect;
	enablePlaceholder = PHONE_INPUT_INITIALS.enablePlaceholder;
	searchCountryFlag = PHONE_INPUT_INITIALS.searchCountryFlag;
	allowedCountries = PhoneCountriesISO;
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();

	@ViewChild('ngF') ngF: NgForm | null = null;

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
	ngAfterViewInit(): void {
		if (this.ngF) {
			this.ngF.form.valueChanges.subscribe(newValue => {
				if (this.form.controls[this.input.key] && newValue) {
					this.form.controls[this.input.key].setValue(newValue.phone_number);
				}
			});
		}
	}

	keyup = (event: any) => {
		this.inputUpdated.emit(event);
	};
}
