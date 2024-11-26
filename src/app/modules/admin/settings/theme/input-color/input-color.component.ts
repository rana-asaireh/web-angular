import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';

@Component({
	selector: 'hyr-input-color',
	templateUrl: './input-color.component.html',
	styleUrls: ['./input-color.component.scss'],
})
export class InputColorComponent {
	@Input() colorInput = new InputBase<string>();
	@Input() secondaryLabel = '';
	@Input() isTextBox = false;
	@Input() form: FormGroup = new FormGroup({});
	@ViewChild('colorInputRef', { static: false, read: ElementRef }) colorInputRef: any;

	constructor() {
		this.colorInput = {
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

	focusColorInput() {
		const colorInputElement: HTMLInputElement | null = this.colorInputRef.nativeElement.querySelector('input');

		if (document.activeElement !== colorInputElement) {
			colorInputElement?.focus(); // Simulate a user click to open the color picker
			colorInputElement?.click(); // Simulate a user click to open the color picker
		}
	}
}
