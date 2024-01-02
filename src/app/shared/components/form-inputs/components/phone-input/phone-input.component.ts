import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../input-base';
import * as intlTelInput from 'intl-tel-input';

@Component({
	selector: 'hyr-phone-input',
	templateUrl: './phone-input.component.html',
	styleUrls: ['./phone-input.component.scss'],
})
export class PhoneInputComponent implements OnInit, AfterViewInit {
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Input() public options: intlTelInput.Options = {
		utilsScript: 'node_modules/intl-tel-input/build/js/utils.js',
		nationalMode: false,
		autoPlaceholder: 'aggressive',
	};
	@Input() public E164PhoneNumber!: string | null;
	@Output() inputUpdated = new EventEmitter<any>();
	@Output() inputChange = new EventEmitter<any>();
	@ViewChild('intlTelInput') private inputElement!: ElementRef;
	@ViewChild('containerDiv') private containerDiv!: ElementRef;
	private privateIntlTelInput!: intlTelInput.Plugin;
	MAX_FIELD_LENGTH = 16;
	countryCode: string | undefined;
	invalidNumber = false;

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
		this.privateIntlTelInput = intlTelInput(this.inputElement.nativeElement, this.options);
		this.inputElement.nativeElement.addEventListener('countrychange', () => {
			this.countryCode = this.privateIntlTelInput.getSelectedCountryData()?.iso2;
			if (this.countryCode) {
				this.intlTelInput.setCountry(this.countryCode);
			}
		});
		if (this.form.controls) {
			setTimeout(() => {
				this.countryCode = this.privateIntlTelInput.getSelectedCountryData()?.iso2;
				this.inputChange.emit({
					input: this.input,
					control: this.form.controls[this.input.key],
					contryCode: this.countryCode,
				});
			});

			this.form.controls[this.input.key].valueChanges.subscribe(value => {
				this.syncValueWithNationalNumberValue(value);
			});
		}
		this.containerDiv.nativeElement.querySelectorAll('.iti__country')?.forEach((element: any) => {
			element.addEventListener('click', () => {
				// reset the input on country change
				this.form.controls[this.input.key].setValue('');
				this.syncValueWithNationalNumberValue();
			});
		});
		this.lookupCountry();
	}

	get intlTelInput(): intlTelInput.Plugin {
		return this.privateIntlTelInput;
	}

	syncValueWithNationalNumberValue(value?: string): void {
		value = value || this.form.controls[this.input.key].value;
		const nationalNumber = this.privateIntlTelInput.getNumber();
		// use set number to trigger country detection
		this.privateIntlTelInput.setNumber(nationalNumber);
		if (
			this.privateIntlTelInput &&
			value !== nationalNumber &&
			(this.input.config?.acceptMultiplePhoneControl ||
				typeof this.input.config?.acceptMultiplePhoneControl === 'undefined')
		) {
			this.form.controls[this.input.key].setValue(nationalNumber);
		}
	}

	lookupCountry(): void {
		if (!this.form.controls[this.input.key].value) {
			const value = localStorage.getItem('countryCode');
			if (value) {
				this.intlTelInput.setCountry(value);
				this.syncValueWithNationalNumberValue();
			}
		}
	}

	onChange(): void {
		this.isInvalidNumber();
		this.inputChange.emit({
			input: this.input,
			control: this.form.controls[this.input.key],
			contryCode: this.countryCode,
		});
	}
	// This function insures that input field for phone number accepts one plus sign for international numbers followed by numbers only ex: +972 5992323233
	numberInputValidator($event: any): void {
		this.invalidNumber = false;
		this.isInvalidNumber();
		// regex that only accepts numbers
		const regex = new RegExp('[0-9]');
		// get number field length
		const fieldLength = $event.target.value.length;
		/* check if the field length exceeds the limit or is the number valid or the key entered is not a number
			if so then don't accept the input
			*/
		if (
			fieldLength === this.MAX_FIELD_LENGTH ||
			this.privateIntlTelInput.isValidNumber() ||
			!regex.test($event.key)
		) {
			// enable user to write + sign only once and when the field is empty
			if ($event.key === '+' && fieldLength === 0) {
				return;
			}
			$event.preventDefault();
		}
	}

	isInvalidNumber() {
		if (!this.privateIntlTelInput.isValidNumber()) {
			this.invalidNumber = true;
			this.form.controls[this.input.key].setErrors({ invalidPhoneNumber: true });
		} else {
			this.invalidNumber = false;
		}
	}
}
