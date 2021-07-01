import { Component, Input, OnInit, EventEmitter, Output } from '@angular/core';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { InputBase } from '../../input-base';
import { FormGroup } from '@angular/forms';

import { generateDateObject } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-datepicker',
	templateUrl: './datepicker.component.html',
	styleUrls: ['./datepicker.component.scss'],
})
export class DatepickerComponent implements OnInit {
	dateModel: NgbDateStruct | null;
	@Input() input: InputBase<string>;
	@Input() disabled = false;
	@Input() form: FormGroup = new FormGroup({});
	@Output() dateSelected = new EventEmitter<any>();
	@Output() inputUpdated = new EventEmitter<any>();

	constructor() {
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
	}

	onDateSelected(date: any): void {
		this.dateSelected.emit({ date, input: this.input });
	}
}
