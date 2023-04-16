import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../input-base';

@Component({
	selector: 'hyr-wild-slider',
	templateUrl: './wild-slider.component.html',
	styleUrls: ['./wild-slider.component.scss'],
})
export class WildSliderComponent implements OnInit {
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	document = document;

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

	changeWidth(event: any): void {
		const outerDiv = document.getElementById(this.input.key);
		this.input.value =
			Math.round(
				((event.clientX - (outerDiv?.getBoundingClientRect()?.left || 0)) / (outerDiv?.offsetWidth || 1)) * 100,
			) + '';
		this.form.controls?.[this.input.key].patchValue(this.input.value);
	}
}
