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
import {
	NgbCalendar,
	NgbDate,
	NgbDateParserFormatter,
	NgbDateStruct,
	NgbDatepickerI18n,
} from '@ng-bootstrap/ng-bootstrap';
import { InputBase } from '../../input-base';
import { FormGroup } from '@angular/forms';

import { fromNgbDateToDate, generateDateObject, getDateString, yearMonthDay } from '@shared/utilities/dates';
import { NOW } from '@shared/constants/general';
import { formInputSize } from '@shared/models/form-input.model';
import { CustomDatepickerI18nService } from './datepicker-18n';
import { CustomDateParserFormatter } from './adapters/custom-date-parser-formatter';

@Component({
	selector: 'hyr-datepicker',
	templateUrl: './datepicker.component.html',
	styleUrls: ['./datepicker.component.scss'],
	providers: [
		{ provide: NgbDatepickerI18n, useClass: CustomDatepickerI18nService },
		{
			provide: NgbDateParserFormatter,
			useClass: CustomDateParserFormatter,
		},
	],
})
export class DatepickerComponent implements OnInit, DoCheck {
	@Input() input: InputBase<string | number[]>;
	@Input() disabled = false;
	@Input() form: FormGroup = new FormGroup({});
	@Input() size: formInputSize = 'md';
	@Output() dateSelected = new EventEmitter<any>();
	@Output() inputUpdated = new EventEmitter<any>();
	minErrorMsg = false;
	maxErrorMsg = false;
	minDateFormatted = '';
	maxDateFormatted = '';
	isMinDateGreaterThanMaxDate = false;
	dateModel = generateDateObject(new Date());
	// for months range datePicker
	hoveredDate: NgbDate | null = null;
	fromDate: NgbDate | null;
	toDate: NgbDate | null;
	shouldShowCalendarIcon = true;

	// to detect changes in min and max properties inside this.input.validation
	private validationDiffer: KeyValueDiffer<string, number> | undefined;

	constructor(
		private differs: KeyValueDiffers,
		private calendar: NgbCalendar,
		public formatter: NgbDateParserFormatter,
	) {
		this.fromDate = calendar.getToday();
		this.toDate = calendar.getNext(calendar.getToday(), 'd', 10);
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
		//for testing between(single and range)
		this.input.config = {
			dateType: 'single',
			...this.input.config,
		};
		if (this.input.config && this.input.config.defaultEmpty) {
			this.dateModel = null;
		}
		if (this.input.value) {
			this.dateModel = this.input.value as any;
		}
		if (this.input.validation) {
			// to detect changes in min and max properties inside this.input.validation
			this.validationDiffer = this.differs.find(this.input.validation).create();
			this.handleMinMaxValidation();
		}
		if (this.input.config?.days) {
			this.form.controls[this.input.key].valueChanges.subscribe(value => {
				this.input.value = value;
			});
		}
		this.shouldShowCalendarIcon =
			!this.disabled && !this.input?.config?.isReadOnly && !this.isMinDateGreaterThanMaxDate;
	}

	ngDoCheck(): void {
		if (this.input.validation && this.validationDiffer) {
			// detect changes in this.input.validation
			const changes = this.validationDiffer.diff(this.input.validation);
			if (changes) {
				this.validationChanged(changes);
				this.handleMinMaxValidation();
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
			this.isMinDateGreaterThanMaxDate = new Date(this.minDateFormatted) > new Date(this.maxDateFormatted);
		}
	}
	dateSelect(date: NgbDateStruct): void {
		if (!this.input.config?.days) {
			this.dateSelected.emit({ date, input: this.input });
		}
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
		this.input.value = value as number[];
	}

	isSelected(date: NgbDate): boolean {
		if (this.input.config?.days) {
			const currentValue = this.form.value[this.input.key];
			if (currentValue) {
				return currentValue.findIndex((day: number) => day === date.day) >= 0;
			}
		} else {
			if (this.input.config?.selectedDates) {
				return !!this.input.config?.selectedDates[getDateString(date)];
			}
		}
		return false;
	}

	defaultMarkDisabled(): boolean {
		return false;
	}

	// months range picker methods
	onDateSelection(date: NgbDate) {
		if (!this.fromDate && !this.toDate) {
			this.fromDate = date;
		} else if (this.fromDate && !this.toDate && date && date.after(this.fromDate)) {
			this.toDate = date;
		} else {
			this.toDate = null;
			this.fromDate = date;
		}
		if (this.fromDate && !this.toDate) {
			this.dateSelected.emit({ date: this.fromDate, input: this.input });
		} else {
			this.dateSelected.emit({ date: this.fromDate, input: this.input });
			this.dateSelected.emit({ date: this.toDate, input: this.input });
		}
	}

	isHovered(date: NgbDate) {
		return (
			this.fromDate &&
			!this.toDate &&
			this.hoveredDate &&
			date.after(this.fromDate) &&
			date.before(this.hoveredDate)
		);
	}

	isInside(date: NgbDate) {
		return this.toDate && date.after(this.fromDate) && date.before(this.toDate);
	}

	isRange(date: NgbDate) {
		return (
			date.equals(this.fromDate) ||
			(this.toDate && date.equals(this.toDate)) ||
			this.isInside(date) ||
			this.isHovered(date)
		);
	}

	validateInput(currentValue: NgbDate | null, input: string): NgbDate | null {
		const parsed = this.formatter.parse(input);
		return parsed && this.calendar.isValid(NgbDate.from(parsed)) ? NgbDate.from(parsed) : currentValue;
	}

	handleMinMaxValidation(): void {
		if (!this.input?.validation) {
			return;
		}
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
}
