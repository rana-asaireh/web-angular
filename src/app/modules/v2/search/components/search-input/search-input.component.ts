import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';

@Component({
	selector: 'hyr-search-input',
	templateUrl: './search-input.component.html',
	styleUrls: ['./search-input.component.scss'],
})
export class SearchInputComponent implements OnInit {
	@Input() inputSchema: InputBase;
	@Input() formGroup: FormGroup = new FormGroup({});
	@Output() resetSearch = new EventEmitter();
	@Output() searchSubmitted = new EventEmitter();

	constructor() {
		this.inputSchema = {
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
}
