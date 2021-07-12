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
	@Output() inputChange = new EventEmitter<any>();
	@Input() controlName: any;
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

	validateMin(): void {
		if (this.form.controls[this.input.key]?.value < Number(this.input?.validation?.min)) {
			this.form.controls[this.input.key].patchValue(this.input?.validation?.min);
		}
	}

	validateMax(): void {
		if (this.form.controls[this.input.key]?.value > Number(this.input?.validation?.max)) {
			this.form.controls[this.input.key].patchValue(this.input?.validation?.max);
		}
	}

	keyup = () => {
		if (this.input?.type === 'number' && !this.input.config?.validateNumberOnBlur) {
			this.validateMin();
			this.validateMax();
		}
		this.inputUpdated.emit({ input: this.input, control: this.form.controls[this.input.key] });
	};

	onChange(): void {
		this.inputChange.emit({ input: this.input, control: this.form.controls[this.input.key] });
	}

	onBlur(): void {
		if (this.input?.type === 'number' && this.input.config?.validateNumberOnBlur) {
			this.validateMin();
			this.validateMax();
		}
	}

	ngOnInit(): void {}
}
