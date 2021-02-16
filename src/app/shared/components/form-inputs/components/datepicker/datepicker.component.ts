import { Component, Input, OnInit, Output } from '@angular/core';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { InputBase } from '../../input-base';
import { FormGroup } from '@angular/forms';
import { EventEmitter } from '@angular/core';

@Component({
	selector: 'hyr-datepicker',
	templateUrl: './datepicker.component.html',
	styleUrls: ['./datepicker.component.scss'],
})
export class DatepickerComponent implements OnInit {
	dateModel: NgbDateStruct;
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() dateSelected = new EventEmitter<any>();

	constructor() {
		this.dateModel = { year: 2020, month: 1, day: 1 };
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
	ngOnInit(): void {}

	onDateSelected(date: any): void {
		console.log(date);
		this.dateSelected.emit({ date, input: this.input });
	}
}
