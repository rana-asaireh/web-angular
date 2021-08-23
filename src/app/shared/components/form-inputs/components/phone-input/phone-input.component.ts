import { PhoneInputService } from './phone-input.service';
import { AfterViewInit, Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup, NgForm } from '@angular/forms';
import { PHONE_INPUT_INITIALS } from '@shared/constants';
import { InputBase } from '../../input-base';
@Component({
	selector: 'hyr-phone-input',
	templateUrl: './phone-input.component.html',
	styleUrls: ['./phone-input.component.scss'],
})
export class PhoneInputComponent implements OnInit, AfterViewInit, OnDestroy {
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();

	@ViewChild('phoneDiv') phoneDiv: any;
	@ViewChild('ngF') ngF: NgForm | null = null;

	separateDialCode = PHONE_INPUT_INITIALS.separateDialCode;
	preferredCountries: any[] = PHONE_INPUT_INITIALS.preferredCountries;
	selectFirstCountry = PHONE_INPUT_INITIALS.selectFirstCountry;
	phoneValidation = PHONE_INPUT_INITIALS.phoneValidation;
	enableAutoCountrySelect = PHONE_INPUT_INITIALS.enableAutoCountrySelect;
	enablePlaceholder = PHONE_INPUT_INITIALS.enablePlaceholder;
	searchCountryFlag = PHONE_INPUT_INITIALS.searchCountryFlag;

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

	ngOnInit(): void {}

	ngAfterViewInit(): void {
		// TODO: find the right place to call this function
		// this.lookupCountry();
		if (this.ngF?.form) {
			this.ngF.form.valueChanges.subscribe(newValue => {
				if (
					this.ngF?.form?.controls[this.input.key]?.dirty &&
					newValue[this.input.key] !== this.form.controls[this.input.key].value &&
					this.tellInputInstance
				) {
					this.form.controls[this.input.key].markAsTouched();
					this.tellInputInstance.isValidNumber();
					this.form.controls[this.input.key].setValue(this.tellInputInstance.getNumber());
					this.inputUpdated.emit(this.tellInputInstance.getNumber());
					if (this.tellInputInstance && newValue[this.input.key]) {
						if (!this.tellInputInstance.isValidNumber()) {
							this.form.controls[this.input.key].setErrors({
								phone: true,
							});
						}
					}
				}
			});
		}

		if (this.form.controls) {
			this.form.controls[this.input.key].valueChanges.subscribe(value => {
				if (this.ngF?.form?.controls[this.input.key]?.value !== value) {
					this.ngF?.form?.controls[this.input.key]?.setValue(value);
					Promise.resolve().then(() => {
						if (value && this.tellInputInstance) {
							this.tellInputInstance.setNumber(value);
						}
					});
				}
			});
		}

		this.phoneDiv.nativeElement.querySelectorAll('.iti__country')?.forEach((element: any) => {
			element.addEventListener('click', () => {
				// reset the input on country change
				this.form.controls[this.input.key].setValue('');
			});
		});
	}

	get tellInputInstance(): any {
		const input = this.phoneDiv.nativeElement.querySelector(`#${this.input.key}`);
		return (window as any).intlTelInputGlobals.getInstance(input);
	}

	ngOnDestroy(): void {
		this.tellInputInstance.destroy();
	}

	lookupCountry(): void {
		this.phoneInputService.lookupCurrentCountry().subscribe((result: { country: string }) => {
			this.tellInputInstance?.setCountry(result.country);
		});
	}
}
