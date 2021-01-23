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
		// input: new FormControl(''),
	});
	@Output() textBoxUpdated = new EventEmitter<any>();
	@Output() checkboxUpdated = new EventEmitter<any>();
	@Output() increment = new EventEmitter<any>();
	@Output() decrement = new EventEmitter<any>();
	@Input() controlName: any;
	// @Input() fArrayName = '';
	@Input() fGroupName = '';
	@Output() updated = new EventEmitter<any>();
	@Output() fileUpdated = new EventEmitter<any>();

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

	isFormValid(): boolean {
		if (this.input.key) {
			return this.form.controls[this.input.key].valid;
		}

		return false;
	}

	textBoxInputUpdated(event: any): void {
		this.textBoxUpdated.emit(event);
	}

	checkboxInputUpdated(event: any): void {
		this.checkboxUpdated.emit(event);
	}

	counterInputIncremented(): void {
		this.increment.emit();
	}

	counterInputDecremented(): void {
		this.decrement.emit();
	}

	ngOnInit(): void {
	}
	fileInputUpdated(event: any): void {
		this.fileUpdated.emit(event);
	}
}
