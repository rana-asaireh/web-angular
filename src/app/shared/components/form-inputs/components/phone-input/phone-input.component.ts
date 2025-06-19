import {
	AfterViewInit,
	Component,
	ElementRef,
	EventEmitter,
	Input,
	OnChanges,
	OnDestroy,
	Output,
	ViewChild,
} from '@angular/core';
import { AbstractControl, FormGroup } from '@angular/forms';
import { InputBase } from '../../input-base';
import * as intlTelInput from 'intl-tel-input';
import { PhoneInputService } from './phone-input.service';
import { Subscription } from 'rxjs';
import { EXCLUDED_COUNTRIES_CODES } from '@shared/constants/general';

@Component({
	selector: 'hyr-phone-input',
	templateUrl: './phone-input.component.html',
	styleUrls: ['./phone-input.component.scss'],
})
export class PhoneInputComponent implements AfterViewInit, OnChanges, OnDestroy {
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Input() public options: intlTelInput.Options = {
		utilsScript: 'node_modules/intl-tel-input/build/js/utils.js',
		nationalMode: false,
		autoPlaceholder: 'aggressive',
		excludeCountries: EXCLUDED_COUNTRIES_CODES,
	};
	@Input() public E164PhoneNumber!: string | null;
	@Output() inputUpdated = new EventEmitter<any>();
	@Output() inputChange = new EventEmitter<any>();
	@ViewChild('intlTelInput') private inputElement!: ElementRef;
	@ViewChild('containerDiv') private containerDiv!: ElementRef;
	private privateIntlTelInput!: intlTelInput.Plugin;
	MAX_FIELD_LENGTH = 16;
	validNumber = true;
	valueChangeSubscription: Subscription | undefined;
	constructor(private phoneInputService: PhoneInputService) {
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
	ngOnChanges(): void {
		if (this.input?.config?.isFilterField) {
			this.form.patchValue({ [this.input.key]: this.input.value });
		}
	}

	ngAfterViewInit(): void {
		this.privateIntlTelInput = intlTelInput(this.inputElement.nativeElement, this.options);
		if (this.form.controls) {
			this.valueChangeSubscription = this.form.controls[this.input.key].valueChanges.subscribe(value => {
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
		if (!this.phoneInputService.countyCodeObservable$.closed) {
			this.phoneInputService.countyCodeObservable$.subscribe((initialized: boolean) => {
				if (initialized) {
					this.lookupCountry();
				}
			});
		}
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
			const isAllowedCountries = value && !EXCLUDED_COUNTRIES_CODES.includes(value);
			if (isAllowedCountries) {
				this.intlTelInput.setCountry(value);
				this.syncValueWithNationalNumberValue();
			}
		}
	}

	onChange(): void {
		this.numericRegexCheck();
		this.inputChange.emit({
			input: this.input,
			control: this.form.controls[this.input.key],
		});
	}
	// This function insures that input field for phone number accepts one plus sign for international numbers followed by numbers only ex: +972 5992323233
	numberInputValidator($event: any): void {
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

	get field(): AbstractControl | null {
		return this.form.get(this.input.key);
	}

	ngOnDestroy(): void {
		this.phoneInputService.countyCodeObservable$.unsubscribe();
		this.valueChangeSubscription?.unsubscribe();
	}

	numericRegexCheck() {
		this.validNumber = true;
		if (this.form.controls[this.input.key].value && !this.privateIntlTelInput.isValidNumber()) {
			this.validNumber = false;
			this.form.controls[this.input.key].setErrors({ invalidPhoneNumber: true });
		}
	}
}
