import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { InputBase } from '../../input-base';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-radio',
	templateUrl: './radio.component.html',
	styleUrls: ['./radio.component.scss'],
})
export class RadioComponent implements OnChanges {
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Input() block = false;
	@Output() inputUpdated = new EventEmitter<any>();
	// unique value for each radio button in group
	@Input() controlName: any;
	// this is used to make sure we always get a unique id for the radio buttons
	id = Date.now();
	document = document;
	currentActive? = null;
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

	ngOnChanges(): void {
		// generate random key to prevent groups of radio buttons to be affected by each others
		if (this.input.config) {
			this.input.config.values = this.input?.config?.values.map((item: any, index: number) => {
				return {
					...item,
					key: Math.random(),
					order: index,
				};
			});
		}
		// to match formControl value with input answer value

		if (this.input?.config?.isFilterField && this.form.value?.[this.input.key] !== this.input?.value) {
			this.form.controls?.[this.input.key]?.setValue(this.input.value);
		}
	}

	getProgressBarValue(radio: any): number {
		const radioOrder = this.input.config?.values.findIndex((radioValue: any) => {
			return this.form.value[this.input.key] === radioValue.value;
		});

		// if radio button order is less or equal selected one make progress bar = 100 "full"
		return radio.order <= radioOrder ? 100 : 0;
	}

	inputChanged(value: any): void {
		if (this.input.config?.radioStyle === 'individualBackground') {
			this.currentActive = value;
		}
		this.inputUpdated.emit({ input: this.input, value });
	}
}
