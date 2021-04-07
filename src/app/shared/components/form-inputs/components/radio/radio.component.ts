import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { InputBase } from '../../input-base';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-radio',
	templateUrl: './radio.component.html',
	styleUrls: ['./radio.component.scss'],
})
export class RadioComponent implements OnInit {
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();

	// unique value for each radio button in group
	@Input() controlName: any;

	// each element should has unique group value name
	@Input() fGroupName = '';

	constructor() {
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
		let value = '';
		if (event.target) {
			value = event.target.value;
		} else {
			value = event;
		}
		this.form.controls[this.input.key].patchValue(value);
		this.input.value = value;
		this.inputUpdated.emit({ input: this.input, value });
	}
}
