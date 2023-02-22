import { Component, Input, OnInit, EventEmitter, Output } from '@angular/core';
import { NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';
import { InputBase } from '../../input-base';
import { FormControl, FormGroup } from '@angular/forms';
import { TextBox } from '../text-box/text-box';
import { InputsGeneratorService } from '../../services/inputs-generator.service';
@Component({
	selector: 'hyr-time-picker',
	templateUrl: './time-picker.component.html',
	styleUrls: ['./time-picker.component.scss'],
})
export class TimePickerComponent implements OnInit {
	@Input() input: InputBase<NgbTimeStruct>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();
	timePickerFormGroup = new FormGroup({});
	timeModel: NgbTimeStruct;
	minuteError = 1;
	hourError = 1;
	isPM = false;
	hours: InputBase<number> = new TextBox({
		key: 'hour',
		type: 'number',
		label: '',
		placeholder: 'talent_acquisition.HH',
		validation: {
			min: 1,
			max: 12,
		},
		config: {
			inputClasses: 'px-2 mt-0',
		},
	});
	minutes: InputBase<number> = new TextBox({
		key: 'minute',
		type: 'number',
		label: '',
		placeholder: 'talent_acquisition.MM',
		validation: {
			min: 0,
			max: 59,
		},
		config: {
			inputClasses: 'px-2 mt-0',
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService) {
		const date = new Date();
		this.timeModel = {
			hour: date.getHours(),
			minute: date.getMinutes(),
			second: date.getSeconds(),
		};
		this.input = {
			value: this.timeModel,
			controlType: '',
			key: '',
			label: '',
			placeholder: '',
			validation: {},
			type: '',
			options: [],
			config: {},
		};
	}

	ngOnInit(): void {
		this.timePickerFormGroup.addControl(
			'minute',
			this.inputsGenerator.generateFormControl({
				...this.minutes,
				value: this.form?.controls[this.input.key]?.value?.minute || '',
			}),
		);
		this.timePickerFormGroup.addControl(
			'hour',
			this.inputsGenerator.generateFormControl({
				...this.hours,
				value: this.form?.controls[this.input.key]?.value?.hour || '',
			}),
		);
		this.timePickerFormGroup.addControl('second', new FormControl(0));
		this.form.setControl(this.input.key, this.timePickerFormGroup);
		if (this.form?.controls[this.input.key].value) {
			this.timeModel = this.form?.controls[this.input.key].value;
		} else {
			const date = new Date();
			this.timeModel = {
				hour: date.getHours(),
				minute: date.getMinutes(),
				second: date.getSeconds(),
			};
			this.form?.controls[this.input.key].patchValue(this.timeModel);
		}

		this.isPM = this.timeModel.hour >= 12 ? true : false;
	}

	onHourChange(): void {
		this.validateTwoDigitsInteger(this.hours);
		this.validateMin(this.hours);
		this.validateMax(this.hours);
		this.changeHour();
		this.inputUpdated.emit({
			date: { input: this.input, control: this.form.controls[this.input.key] },
			input: this.input,
		});
	}

	onMinuteChange(): void {
		this.validateTwoDigitsInteger(this.minutes);
		this.validateMin(this.minutes);
		this.validateMax(this.minutes);
		this.inputUpdated.emit({
			date: { input: this.input, control: this.form.controls[this.input.key] },
			input: this.input,
		});
	}

	toggleTime(): void {
		this.isPM = !this.isPM;
		this.changeHour();
	}

	changeHour(): void {
		let value = this.timePickerFormGroup.controls?.hour?.value || '';

		if (value && this.isPM) {
			value = value === 12 ? 0 : +value + 12;
		}
		this.form?.get(this.input.key)?.get('hour')?.patchValue(value);
	}

	validateTwoDigitsInteger(input: InputBase<number>): void {
		let value = this.timePickerFormGroup.controls[input.key].value as string;
		let moreThanTwoDigits = false;
		if (value?.length > 2) {
			moreThanTwoDigits = true;
			value = value.slice(1, 3);
		}
		value = value?.replace(/\D/g, '');
		value = moreThanTwoDigits && value.length === 1 ? '0' + value : value;
		this.timePickerFormGroup.controls[input.key].setValue(value);
	}

	validateMin(input: InputBase<number>): boolean {
		if (
			this.timePickerFormGroup.controls[input.key]?.value &&
			Number(this.timePickerFormGroup.controls[input.key]?.value) < Number(input?.validation?.min)
		) {
			this.form.controls[this.input.key].setErrors({ minError: true });
			this.timePickerFormGroup.controls[input.key].setValue(null);
			return true;
		}
		return false;
	}

	validateMax(input: InputBase<number>): boolean {
		if (
			this.timePickerFormGroup.controls[input.key]?.value &&
			Number(this.timePickerFormGroup.controls[input.key]?.value) > Number(input?.validation?.max)
		) {
			this.form.controls[this.input.key].setErrors({ maxError: true });
			this.timePickerFormGroup.controls[input.key].setValue(null);
			return true;
		}
		return false;
	}

	onBlur() {}
}
