import { Component, Input, OnInit, EventEmitter, Output } from '@angular/core';
import { NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';
import { InputBase } from '../../input-base';
import { AbstractControl, FormControl, FormGroup, Validators } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES, TIME_PICKER_KEYS } from '@shared/constants/inputs';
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
	isPM = false;
	formKeyControl?: AbstractControl;
	timePickerControls?: { [key: string]: AbstractControl };
	hours: DynamicInput = {
		key: TIME_PICKER_KEYS.HOUR,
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
		key: TIME_PICKER_KEYS.MINUTE,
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
		this.initializeConstantsAndFormGroup();
		this.checkIfFormHasValueAndUpdateTimeModel();
		this.isPM = this.timeModel.hour >= 12;
		this.patchValue();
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
	}

	timeUpdated(key: string): void {
		if (isNotNullable(this.timeModel?.[key])) {
			if (key === TIME_PICKER_KEYS.HOUR) {
				if (
					Number(this.timePickerControls?.[key].value) !== 12 &&
					Number(this.timePickerControls?.[key].value) !== 0
				) {
					this.timeModel[key] = this.isPM
						? Number(this.timePickerControls?.[key].value) + 12
						: Number(this.timePickerControls?.[key].value);
				} else {
					this.handle12Case(Number(this.timePickerControls?.[key].value));
				}
				this.timeModel.hourIn12Format =
					Number(this.timePickerControls?.[key].value) > 12
						? Number(this.timePickerControls?.[key].value) - 12
						: Number(this.timePickerControls?.[key].value);
			} else {
				this.timeModel[key] = Number(this.timePickerControls?.[key].value);
			}
		}
		this.patchValue();
	}

	patchValue(): void {
		this.form.controls[this.input.key].patchValue(this.timeModel);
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

	initializeConstantsAndFormGroup(): void {
		this.formKeyControl = this.form.controls[this.input.key];
		this.timePickerControls = this.timePickerFormGroup.controls;
		const formGroup = new FormGroup({
			[TIME_PICKER_KEYS.HOUR]: new FormControl(
				this.formKeyControl?.value.hour ?? this.timeModel.hour,
				Validators.required,
			),
			[TIME_PICKER_KEYS.MINUTE]: new FormControl(
				this.formKeyControl?.value.minute ?? this.timeModel.minute,
				Validators.required,
			),
			[TIME_PICKER_KEYS.SECOND]: new FormControl(
				this.formKeyControl?.value.second ?? this.timeModel.second,
				Validators.required,
			),
		});
		this.form.setControl(this.input.key, formGroup);
	}

	checkIfFormHasValueAndUpdateTimeModel(): void {
		if (
			isNotNullable(this.formKeyControl?.value.hour) &&
			isNotNullable(this.formKeyControl?.value.minute) &&
			isNotNullable(this.formKeyControl?.value.second)
		) {
			this.timeModel = {
				...this.formKeyControl?.value,
				hourIn12Format:
					this.formKeyControl?.value.hour > 12
						? this.formKeyControl?.value.hour - 12
						: this.formKeyControl?.value.hour,
			};
		} else {
			this.initializeTimeModel();
		}
	}
}
