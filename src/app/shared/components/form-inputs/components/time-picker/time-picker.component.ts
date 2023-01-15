import { Component, Input, OnInit, EventEmitter, Output } from '@angular/core';
import { NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';
import { InputBase } from '../../input-base';
import { FormGroup } from '@angular/forms';
@Component({
	selector: 'hyr-time-picker',
	templateUrl: './time-picker.component.html',
	styleUrls: ['./time-picker.component.scss'],
})
export class TimePickerComponent implements OnInit {
	timeModel: NgbTimeStruct | null;
	@Input() input: InputBase<NgbTimeStruct>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();

	constructor() {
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
		this.setTimeModelValue();
	}

	setTimeModelValue() {
		if (this.input.config && this.input.config.defaultEmpty) {
			this.timeModel = null;
		} else if (this.input.value) {
			this.timeModel = this.input.value;
		} else if (this.form?.controls[this.input.key].value) {
			this.timeModel = this.form?.controls[this.input.key].value;
		}
	}

	onTimeChange(date: any): void {
		this.inputUpdated.emit({ date, input: this.input });
	}
}
