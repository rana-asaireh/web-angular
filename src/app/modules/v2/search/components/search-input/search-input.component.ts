import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { JOB_POST_GENERAL } from '@shared/constants/general';

@Component({
	selector: 'hyr-search-input',
	templateUrl: './search-input.component.html',
	styleUrls: ['./search-input.component.scss'],
})
export class SearchInputComponent implements OnChanges {
	@Input() inputSchema: InputBase = {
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
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() inputValue = '';
	@Input() disableSearch = false;
	@Output() resetSearch = new EventEmitter();
	@Output() submitSearch = new EventEmitter();

	constructor() {}

	ngOnChanges(): void {
		this.formGroup.get(JOB_POST_GENERAL.TERM)?.patchValue(this.inputValue);
		if (this.inputSchema) {
			this.inputSchema = {
				...this.inputSchema,
				config: { ...this.inputSchema?.config, isReadOnly: this.disableSearch },
			};
		}
	}
}
