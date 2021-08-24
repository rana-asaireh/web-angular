import { PhoneInputService } from './phone-input.service';
import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../input-base';
import * as intlTelInput from 'intl-tel-input';

@Component({
	selector: 'hyr-phone-input',
	templateUrl: './phone-input.component.html',
	styleUrls: ['./phone-input.component.scss'],
})
export class PhoneInputComponent implements OnInit, AfterViewInit /* OnDestroy */ {
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();
	@Input() public options: intlTelInput.Options = {};
	@Input() public E164PhoneNumber!: string | null;
	@Output() private E164PhoneNumberChange = new EventEmitter<string | null>();
	@ViewChild('intlTelInput') private inputElement!: ElementRef;
	private privatePhoneNumber!: string;
	private privateIntlTelInput!: intlTelInput.Plugin;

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
		this.privateIntlTelInput = intlTelInput(this.inputElement.nativeElement, this.options);
		/* if (this.ngF?.form) {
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

		*/
	}

	get intlTelInput(): intlTelInput.Plugin {
		return this.privateIntlTelInput;
	}

	get phoneNumber(): string {
		return this.privatePhoneNumber;
	}

	set phoneNumber(value: string) {
		if (!!value) {
			this.privateIntlTelInput.setNumber(value);
		}
		this.privatePhoneNumber = value;
		this.i18nizePhoneNumber();
	}

	public i18nizePhoneNumber(): void {
		this.E164PhoneNumber = null;
		if (this.privateIntlTelInput.isValidNumber()) {
			this.E164PhoneNumber = this.privateIntlTelInput.getNumber();
		}
		this.E164PhoneNumberChange.emit(this.E164PhoneNumber);
	}

	/* 	get tellInputInstance(): any {
		const input = this.phoneDiv.nativeElement.querySelector(`#${this.input.key}`);
		return (window as any).intlTelInputGlobals.getInstance(input);
	} */

	/* 	ngOnDestroy(): void {
		this.tellInputInstance.destroy();
	} */

	lookupCountry(): void {
		this.phoneInputService.lookupCurrentCountry().subscribe((result: { country: string }) => {
			this.intlTelInput.setCountry(result.country);
		});
	}
}
