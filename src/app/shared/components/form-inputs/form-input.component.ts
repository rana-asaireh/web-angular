import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { InputBase } from './input-base';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-form-input',
	templateUrl: './form-input.component.html',
	styleUrls: ['./form-input.component.scss'],
})
export class FormInputComponent implements OnInit {
	@Input() input: InputBase<any>;
	@Input() form: FormGroup = new FormGroup({
		input: new FormControl(''),
	});
	@Output() updated = new EventEmitter<any>();
	@Output() fileUpdated = new EventEmitter<any>();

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

	isFormValid(): boolean {
		if (this.input.key) {
			return this.form.controls[this.input.key].valid;
		}

		return false;
	}

	inputUpdated(event: any): void {
		this.updated.emit(event);
	}

	fileInputUpdated(event: any): void {
		console.log(event);
		this.fileUpdated.emit(event);
	}

	ngOnInit(): void {}
}
