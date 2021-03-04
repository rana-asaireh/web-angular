import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { InputBase } from '../../input-base';
import { FormGroup } from '@angular/forms';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-checkbox',
	templateUrl: './checkbox.component.html',
	styleUrls: ['./checkbox.component.scss'],
})
export class CheckboxComponent implements OnInit, OnChanges {
	@Input() input: InputBase<boolean>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();
	@Input() controlName: any;
	@Input() fGroupName = '';

	imageLoadError = false;
	apiPaths = apiPaths;

	constructor() {
		this.input = {
			value: true,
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

	ngOnChanges(): void {}

	inputChanged(): void {
		// this.form.controls['name'] will be available for dynamic array of groups of checkboxes
		this.inputUpdated.emit({
			input: this.input,
			control: this.form.controls[this.input.key] ? this.form.controls[this.input.key] : this.form.controls.name,
		});
	}
}
