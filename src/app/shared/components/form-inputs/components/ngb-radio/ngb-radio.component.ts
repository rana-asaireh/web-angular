import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../input-base';

@Component({
	selector: 'hyr-ngb-radio',
	templateUrl: './ngb-radio.component.html',
	styleUrls: ['./ngb-radio.component.scss'],
})
export class NgbRadioComponent implements OnInit {
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();

	// unique value for each radio button in group
	@Input() controlName: any;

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

	inputChanged(value: any): void {
		this.inputUpdated.emit({ input: this.input, value });
	}
}
