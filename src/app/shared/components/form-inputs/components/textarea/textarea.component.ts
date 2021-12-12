import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { InputBase } from '../../input-base';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-textarea',
	templateUrl: './textarea.component.html',
	styleUrls: ['./textarea.component.scss'],
})
export class TextareaComponent implements OnInit {
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();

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

	onChange(): void {
		this.inputUpdated.emit({ input: this.input, control: this.form.controls[this.input.key] });
	}
}
