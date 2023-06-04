import { Component, Input, OnInit, EventEmitter, Output } from '@angular/core';
import { NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';
import { InputBase } from '../../input-base';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { isNotNullable } from '@shared/utilities/object';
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
	timeModel!: { hour: number; minute: number; second: number; hourIn12Format: number };
	minuteError = 1;
	hourError = 1;
	isPM = false;
	hours: DynamicInput = {
		key: 'hour',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: '',
		placeholder: 'talent_acquisition.HH',
		validations: {
			min: 1,
			max: 12,
			isFloat: true,
			exists: true,
		},
	};

	minutes: DynamicInput = {
		key: 'minute',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: '',
		placeholder: 'talent_acquisition.MM',
		validations: {
			min: 0,
			max: 59,
			isFloat: true,
			exists: true,
		},
	};

	constructor() {
		this.initializeTimeModel();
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
		const formGroup = new FormGroup({
			hour: new FormControl(this.timeModel.hour, Validators.required),
			minute: new FormControl(this.timeModel.minute, Validators.required),
			second: new FormControl(this.timeModel.second, Validators.required),
		});
		this.form.setControl(this.input.key, formGroup);
		if (this.form?.controls[this.input.key].value.hour && this.form?.controls[this.input.key].value.minute) {
			this.timeModel = {
				...this.form?.controls[this.input.key].value,
				hourIn12Format:
					this.form?.controls[this.input.key].value.hour > 12
						? this.form?.controls[this.input.key].value.hour - 12
						: this.form?.controls[this.input.key].value.hour,
			};
		} else {
			this.initializeTimeModel();
		}
		this.isPM = this.timeModel.hour >= 12 ? true : false;
		this.patchValue();
	}

	onHourChange(): void {
		this.inputUpdated.emit({
			date: { input: this.input, control: this.form.controls[this.input.key] },
			input: this.input,
		});
	}

	onMinuteChange(): void {
		this.inputUpdated.emit({
			date: { input: this.input, control: this.form.controls[this.input.key] },
			input: this.input,
		});
	}

	toggleTime(): void {
		this.isPM = !this.isPM;
		this.convertTime();
		this.patchValue();
	}

	timeUpdated(key: string): void {
		if (isNotNullable(this.timeModel?.[key])) {
			if (key === 'hour') {
				if (
					Number(this.timePickerFormGroup.controls?.[key].value) !== 12 &&
					Number(this.timePickerFormGroup.controls?.[key].value) !== 0
				) {
					this.timeModel[key] = this.isPM
						? Number(this.timePickerFormGroup.controls?.[key].value) + 12
						: Number(this.timePickerFormGroup.controls?.[key].value);
				} else {
					this.handle12Case(Number(this.timePickerFormGroup.controls?.[key].value));
				}
				this.timeModel.hourIn12Format =
					Number(this.timePickerFormGroup.controls?.[key].value) > 12
						? Number(this.timePickerFormGroup.controls?.[key].value) - 12
						: Number(this.timePickerFormGroup.controls?.[key].value);
			} else {
				this.timeModel[key] = Number(this.timePickerFormGroup.controls?.[key].value);
			}
		}
		this.patchValue();
	}

	patchValue(): void {
		this.form?.controls[this.input.key].patchValue(this.timeModel);
		this.hours.answer = [this.timeModel.hourIn12Format + ''];
		this.minutes.answer = [this.timeModel.minute + ''];
	}

	convertTime(): void {
		if (this.timeModel.hour !== 12 && this.timeModel.hour !== 0) {
			this.timeModel.hour = this.isPM ? this.timeModel.hour + 12 : this.timeModel.hourIn12Format;
		} else {
			this.handle12Case();
		}
	}

	handle12Case(hour?: number): void {
		// 12 has a special case that when it's pm it stays 12 and am will have a value of 0.
		this.timeModel.hour = !this.isPM ? 0 : hour || this.timeModel.hourIn12Format;
	}
	initializeTimeModel(): void {
		const date = new Date();
		this.timeModel = {
			hour: date.getHours(),
			minute: date.getMinutes(),
			second: date.getSeconds(),
			hourIn12Format: date.getHours() > 12 ? date.getHours() - 12 : date.getHours(),
		};
	}
}
