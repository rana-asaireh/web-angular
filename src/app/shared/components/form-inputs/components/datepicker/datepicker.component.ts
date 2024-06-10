import {
	Component,
	Input,
	OnInit,
	EventEmitter,
	Output,
	KeyValueDiffer,
	KeyValueDiffers,
	DoCheck,
} from '@angular/core';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { InputBase } from '../../input-base';
import { FormGroup } from '@angular/forms';

import { fromNgbDateToDate, generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { NOW } from '@shared/constants/general';

@Component({
	selector: 'hyr-datepicker',
	templateUrl: './datepicker.component.html',
	styleUrls: ['./datepicker.component.scss'],
})
export class DatepickerComponent implements OnInit, DoCheck {
	dateModel: NgbDateStruct | null;
	@Input() input: InputBase<string | number[]>;
	@Input() disabled = false;
	@Input() form: FormGroup = new FormGroup({});
	@Output() dateSelected = new EventEmitter<any>();
	@Output() inputUpdated = new EventEmitter<any>();
	minErrorMsg = false;
	maxErrorMsg = false;
	minDateFormatted = '';
	maxDateFormatted = '';
	isDisabled = false;
	// to detect changes in min and max properties inside this.input.validation
	private validationDiffer: KeyValueDiffer<string, number> | undefined;

	constructor(private differs: KeyValueDiffers) {
		this.dateModel = generateDateObject(new Date());
		this.input = {
			value: generateDateObject(new Date()),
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
		if (this.input.config && this.input.config.defaultEmpty) {
			this.dateModel = null;
		}
		if (this.input.value) {
			this.dateModel = this.input.value as any;
		}
		if (this.input.validation) {
			// to detect changes in min and max properties inside this.input.validation
			this.validationDiffer = this.differs.find(this.input.validation).create();
			const { min, max, max_date, min_date } = this.input.validation;
			const today = generateDateObject(new Date());
			if (min || min_date) {
				this.input.validation.min = min_date === NOW ? today : min;
				this.minDateFormatted = yearMonthDay(this.input.validation.min);
			}
			if (max || max_date) {
				this.input.validation.max = max_date === NOW ? today : max;
				this.maxDateFormatted = yearMonthDay(this.input.validation.max);
			}
		}
		if (this.input.config?.days) {
			this.form.controls[this.input.key].valueChanges.subscribe(value => {
				this.input.value = value;
			});
		}
		this.isDisabled = this.checkIfInputDisabled();
	}

	ngDoCheck(): void {
		this.isDisabled = this.checkIfInputDisabled();
		if (this.input.validation && this.validationDiffer) {
			// detect changes in this.input.validation
			const changes = this.validationDiffer.diff(this.input.validation);
			if (changes) {
				this.validationChanged(changes);
			}
		}
	}

	onDateSelected(date: any): void {
		this.minErrorMsg = false;
		this.maxErrorMsg = false;
		this.validateMin();
		this.validateMax();
		this.dateSelected.emit({ date, input: this.input });
	}

	checkIfInputDisabled(): boolean {
		return this.disabled || this.input.config?.isDisabled || this.input.config?.isReadOnly;
	}

	validateMin(): void {
		if (
			this.input.validation?.min &&
			this.form.controls[this.input.key]?.value &&
			fromNgbDateToDate(this.form.controls[this.input.key]?.value) <
				fromNgbDateToDate(this.input?.validation?.min)
		) {
			this.form.controls[this.input.key].setErrors({ minError: true });
			this.minErrorMsg = true;
		}
	}

	validateMax(): void {
		if (
			this.input.validation?.max &&
			this.form.controls[this.input.key]?.value &&
			fromNgbDateToDate(this.form.controls[this.input.key]?.value) >
				fromNgbDateToDate(this.input?.validation?.max)
		) {
			this.form.controls[this.input.key].setErrors({ maxError: true });
			this.maxErrorMsg = true;
		}
	}
	validationChanged(changes: any): void {
		if ((changes._records as Map<any, any>).get('min')) {
			this.minDateFormatted = yearMonthDay(this.input.validation?.min);
			// validate min if min changed
			this.minErrorMsg = false;
			this.validateMin();
		}
		if ((changes._records as Map<any, any>).get('max')) {
			this.maxDateFormatted = yearMonthDay(this.input.validation?.max);
			// validate max if max changed
			this.maxErrorMsg = false;
			this.validateMax();
		}
		if (this.maxDateFormatted && this.minDateFormatted) {
			this.isDisabled = this.isDisabled || new Date(this.minDateFormatted) > new Date(this.maxDateFormatted);
		}
	}

	onDayClicked(date: NgbDateStruct): void {
		const value = [...(this.input.value || [])];
		const index = value.indexOf(date.day);
		if (index === -1) {
			value.push(date.day);
		} else {
			value.splice(index, 1);
		}
		this.form.patchValue({
			[this.input.key]: value,
		});
	}

	isSelected(date: NgbDateStruct): boolean {
		const currentValue = this.form.value[this.input.key];
		if (currentValue) {
			return currentValue.findIndex((day: number) => day === date.day) >= 0;
		}

		return false;
	}

	defaultMarkDisabled(): boolean {
		return false;
	}
}
