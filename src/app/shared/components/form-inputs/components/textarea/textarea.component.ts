import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { InputBase } from '../../input-base';
import { AbstractControl, FormGroup } from '@angular/forms';
import { DynamicInputPainterService } from '@shared/components/input-builder/dynamic-input-painter/dynamic-input-painter.service';
import { stripHtmlTags } from '@shared/utilities/string';

@Component({
	selector: 'hyr-textarea',
	templateUrl: './textarea.component.html',
	styleUrls: ['./textarea.component.scss'],
})
export class TextareaComponent implements OnInit {
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();
	@Output() inputBlur = new EventEmitter<any>();
	@ViewChild('textArea') textArea!: ElementRef<HTMLTextAreaElement>;
	constructor(private dynamicInputPainterService: DynamicInputPainterService) {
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

	previousValue = '';
	ngOnInit(): void {
		setTimeout(() => {
			const textarea = this.textArea.nativeElement;
			this.previousValue = JSON.parse(JSON.stringify(this.form.getRawValue()?.[this.input?.key])); // Store the current value for future reference
			this.resizeTextarea(textarea);
		});
	}

	onChange(): void {
		this.inputUpdated.emit({ input: this.input, control: this.form.controls[this.input.key] });
	}

	//This function performs auto-resizing of the textarea and handles text deletion based on the number of rows.
	resizeTextarea(textarea: HTMLTextAreaElement): void {
		if (!this.input.config?.autoResize) {
			return;
		}
		const maxRows = this.input.config?.maxRows ? this.input.config?.maxRows : 10;
		// get the number of rows in the textarea
		const numberOfRows = Math.ceil(textarea.scrollHeight / parseFloat(getComputedStyle(textarea).lineHeight)) - 1;

		// if the number of rows greater than the maximum , restore the previous value
		if (numberOfRows > maxRows) {
			textarea.value = this.previousValue;
		} else {
			this.previousValue = JSON.parse(JSON.stringify(textarea.value)); // Store the current value for future reference
		}
		// Adjust the height of the textarea to fit the content without scrolling
		textarea.style.height = 'auto';
		textarea.style.height = textarea.scrollHeight + 'px';
	}

	onPaste(event: Event): void {
		const textarea = event.target as HTMLTextAreaElement;
		this.resizeTextarea(textarea);
	}
	autoResizing(event: Event): void {
		const textarea = event.target as HTMLTextAreaElement;
		this.resizeTextarea(textarea);
	}
	get field(): AbstractControl | null {
		return this.form.get(this.input.key);
	}

	onBlur(): void {
		const control = this.form?.controls?.[this.input.key];

		if (control) {
			this.dynamicInputPainterService.trimValue({
				form: this.form,
				inputKey: this.input.key,
			});
			if (!this.input?.config?.acceptHtmlTags) {
				control.setValue(stripHtmlTags({ value: control.value }), { emitEvent: false });
			}
		}

		this.inputBlur.emit({
			input: this.input,
			control,
		});
	}
}
