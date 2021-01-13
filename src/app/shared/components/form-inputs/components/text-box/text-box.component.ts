import { Component, Input, OnInit } from '@angular/core';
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

	constructor() {
		this.input = {
			value: '',
			controlType: '',
			key: '',
			label: '',
			validation: {},
			type: '',
			options: [],
			config: {},
		};
	}

	ngOnInit(): void {}
}
