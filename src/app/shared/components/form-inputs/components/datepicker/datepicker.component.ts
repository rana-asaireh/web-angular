import { Component, Input, OnInit, EventEmitter, Output } from '@angular/core';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { InputBase } from '../../input-base';
import { FormGroup } from '@angular/forms';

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
	@Output() inputUpdated = new EventEmitter<any>();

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

	inputChanged(event: any): void {
		this.inputUpdated.emit(event);
	}

	onDateSelected(date: any): void {
		this.dateSelected.emit({ date, input: this.input });
	}
}
