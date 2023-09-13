import { Component, Input, OnInit, EventEmitter, Output } from '@angular/core';
import { InputBase } from '../../input-base';
import { AbstractControl, FormControl, FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES, TIME_PICKER_KEYS } from '@shared/constants/inputs';
import { isNotNullable } from '@shared/utilities/object';
import { NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';
import { convertTo12HFormat } from '@shared/utilities/dates';
@Component({
	selector: 'hyr-time-picker',
	templateUrl: './time-picker.component.html',
	styleUrls: ['./time-picker.component.scss'],
})
export class TimePickerComponent implements OnInit {
	@Input() input: InputBase<NgbTimeStruct | string>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();
	time = '';
	show = false;
	timePickerFormGroup = new FormGroup({});
	timeModel!: { hour: number; minute: number; second: number; hourIn12Format: number };
	isPM = false;
	formKeyControl?: AbstractControl;
	timePickerControls?: { [key: string]: AbstractControl };
	valueIsFromCurrentTime = false;
	hours: DynamicInput = {
		key: TIME_PICKER_KEYS.HOUR_IN_12H,
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: '',
		placeholder: 'talent_acquisition.hh',
		validations: {
			min: 1,
			max: 12,
			isFloat: true,
			exists: true,
		},
		config: {
			hideTopLabel: true,
		},
	};

	minutes: DynamicInput = {
		key: TIME_PICKER_KEYS.MINUTE,
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: '',
		placeholder: 'talent_acquisition.mm',
		validations: {
			min: 0,
			max: 59,
			isFloat: true,
			exists: true,
		},
		config: {
			hideTopLabel: true,
		},
	};

	constructor() {
		this.initializeTimeModel();
		this.input = {
			value: '',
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
		this.input.config = { setCurrentTimeAsValueForTimePicker: true, ...this.input.config };
		this.initializeConstantsAndFormGroup();
		this.checkIfFormHasValueAndUpdateTimeModel();
		this.isPM = this.timeModel?.hour >= 12;
		if (!this.valueIsFromCurrentTime) {
			this.patchValue();
		}
	}

	onHourChange(): void {
		this.inputUpdated.emit({
			date: { input: this.input, control: this.formKeyControl },
			input: this.input,
		});
	}

	onMinuteChange(): void {
		this.inputUpdated.emit({
			date: { input: this.input, control: this.formKeyControl },
			input: this.input,
		});
	}

	toggleTime(): void {
		this.isPM = !this.isPM;
		this.convertTime();
		this.patchValue();
		this.form.controls[this.input.key].patchValue({
			[TIME_PICKER_KEYS.HOUR_IN_12H]: `${this.timeModel.hourIn12Format}`.padStart(2, '0'),
			[TIME_PICKER_KEYS.MINUTE]: `${this.timeModel.minute}`.padStart(2, '0'),
		});
	}

	timeUpdated(key: string): void {
		if (isNotNullable(this.timeModel?.[key]) || this.timeModel?.[key] === '') {
			if (key === TIME_PICKER_KEYS.HOUR && isNotNullable(this.timeModel?.[TIME_PICKER_KEYS.HOUR_IN_12H])) {
				this.timeModel[TIME_PICKER_KEYS.HOUR_IN_12H] = Number(
					this.timePickerControls?.[TIME_PICKER_KEYS.HOUR_IN_12H].value,
				);
				this.timeModel[key] = this.isPM
					? Number(this.timePickerControls?.[TIME_PICKER_KEYS.HOUR_IN_12H].value) + 12
					: Number(this.timePickerControls?.[TIME_PICKER_KEYS.HOUR_IN_12H].value);
				if (Number(this.timeModel?.[key]) % 12 === 0) {
					this.handle12Case(Number(this.timeModel?.[key]));
				}
			} else {
				this.timeModel[key] = this.timePickerControls?.[key].value.length
					? Number(this.timePickerControls?.[key].value)
					: this.timePickerControls?.[key].value;
			}
		}
		this.patchValue(key);
	}

	patchValue(keyToPatch?: string): void {
		this.form.controls[this.input.key].patchValue(
			keyToPatch ? { [keyToPatch]: `${this.timeModel?.[keyToPatch]}`.padStart(2, '0') } : this.timeModel,
		);
		this.hours.answer = [`${this.timeModel.hourIn12Format}`.padStart(2, '0')];
		this.minutes.answer = [`${this.timeModel.minute}`.padStart(2, '0')];
	}

	convertTime(): void {
		if (Number(this.timeModel.hour) % 12 !== 0) {
			this.timeModel.hour = this.isPM ? Number(this.timeModel.hour) + 12 : Number(this.timeModel.hourIn12Format);
		} else {
			this.handle12Case();
		}
	}

	handle12Case(hour?: number): void {
		// 12 has a special case that when it's pm it stays 12 and am will have a value of 0.
		const currentHour = Number(hour) || Number(this.timeModel.hourIn12Format);
		this.timeModel.hour = !this.isPM ? 0 : currentHour > 12 ? currentHour - 12 : currentHour;
	}

	initializeTimeModel(): void {
		const date = new Date();
		this.timeModel = {
			hour: date.getHours(),
			minute: date.getMinutes(),
			second: date.getSeconds(),
			hourIn12Format: convertTo12HFormat(date.getHours()),
		};
	}

	initializeConstantsAndFormGroup(): void {
		this.formKeyControl = this.form.controls[this.input.key];
		this.timePickerControls = this.timePickerFormGroup.controls;
		this.timePickerFormGroup.addControl(
			TIME_PICKER_KEYS.HOUR,
			new FormControl(Number(this.formKeyControl?.value?.hour ?? this.timeModel.hour)),
		);
		this.timePickerFormGroup.addControl(
			TIME_PICKER_KEYS.SECOND,
			new FormControl(Number(this.formKeyControl?.value?.second ?? this.timeModel.second)),
		);
		this.form.setControl(this.input.key, this.timePickerFormGroup);
	}

	checkIfFormHasValueAndUpdateTimeModel(): void {
		if (
			isNotNullable(this.formKeyControl?.value?.hour) &&
			isNotNullable(this.formKeyControl?.value?.minute) &&
			isNotNullable(this.formKeyControl?.value?.second)
		) {
			Object.values(TIME_PICKER_KEYS).forEach(key => {
				this.timeModel[key] = Number(this.formKeyControl?.value?.[key]);
			});
		} else {
			this.initializeTimeModel();
			if (!this.input?.config?.setCurrentTimeAsValueForTimePicker) {
				this.valueIsFromCurrentTime = true;
			}
		}
	}
	showHideTimePicker(): boolean {
		return (this.show = !this.show);
	}

	onBlur(key: string): void {
		if (this.input.config?.isReadOnly) {
			return;
		}
		const keyToPatch = key === this.hours.key ? this.timeModel.hourIn12Format : this.timeModel?.[key];
		this.form.controls?.[this.input.key].patchValue({ [key]: `${keyToPatch}`.padStart(2, '0') });
	}
}
