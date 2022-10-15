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
	timeModel: NgbTimeStruct;
	@Input() input: InputBase<NgbTimeStruct>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();
	time = '';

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
		if (this.form?.controls[this.input.key].value) {
			this.timeModel = this.form?.controls[this.input.key].value;
		} else {
			const date = new Date();
			this.timeModel = {
				hour: date.getHours(),
				minute: date.getMinutes(),
				second: date.getSeconds(),
			};
		}
	}

	onTimeChange(date: any): void {
		this.inputUpdated.emit({ date, input: this.input });
		this.time = this.timeModel.hour + ' : ' + this.timeModel.minute;
	}

	showTimePicker(): void {
		document.getElementById('timePicker')?.classList.remove('d-none');
		document.getElementById('timePicker')?.classList.add('d-block');
	}
	hideTimePicker(): void {
		document.getElementById('timePicker')?.classList.remove('d-block');
		document.getElementById('timePicker')?.classList.add('d-none');
	}
}
