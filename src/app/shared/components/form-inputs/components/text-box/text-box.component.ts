import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../input-base';
@Component({
	selector: 'hyr-text-box',
	templateUrl: './text-box.component.html',
	styleUrls: ['./text-box.component.scss'],
})
export class TextBoxComponent implements OnInit {
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();
	@Input() controlName: any;
	// @Input() fArrayName = '';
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

	keyup = () => {
		this.inputUpdated.emit({input: this.input, control: this.form.controls[this.input.key] });
	}

	ngOnInit(): void {
	}
}
