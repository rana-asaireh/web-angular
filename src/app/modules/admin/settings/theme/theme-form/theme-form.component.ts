import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../../shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { FileUpload } from '../../../../../shared/components/form-inputs/components/file-upload/file-upload';
import { Theme } from '../../../../../shared/models/theme.model';

@Component({
	selector: 'hyr-theme-form',
	templateUrl: './theme-form.component.html',
	styleUrls: ['./theme-form.component.scss'],
})
export class ThemeFormComponent implements OnInit, OnChanges {
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() theme: Theme = {
		heading_color: '',
		logo: '',
		primary_color: '',
		secondary_color: '',
		text_color: ''
	};
	@Input() isLoading = false;
	@Input() successMsg = '';
	@Input() errorMsg = '';
	formGroup: FormGroup = new FormGroup({});
	logo: InputBase<string> = new FileUpload({
		key: 'logo',
		label: 'settings.theme.change_logo',
		config: {
			hideTopLabel: true,
			accept: 'image/*',
		},
	});
	primaryColor: InputBase<string> = new TextBox({
		key: 'primaryColor',
		type: 'color',
		value: '#3177f6',
		label: 'settings.theme.primary_color',
		config: {
			hideTopLabel: true,
			classes: 'p-0 border-0',
		},
	});
	secondaryColor: InputBase<string> = new TextBox({
		key: 'secondaryColor',
		type: 'color',
		value: '#594bcd',
		label: 'settings.theme.secondary_color',
		config: {
			hideTopLabel: true,
			classes: 'p-0 border-0',
		},
	});
	headingColor: InputBase<string> = new TextBox({
		key: 'headingColor',
		type: 'color',
		value: '#333333',
		label: 'settings.theme.heading_color',
		config: {
			hideTopLabel: true,
			classes: 'p-0 border-0',
		},
	});
	textColor: InputBase<string> = new TextBox({
		key: 'textColor',
		type: 'color',
		value: '#808d93',
		label: 'settings.theme.text_color',
		config: {
			hideTopLabel: true,
			classes: 'p-0 border-0',
		},
	});
	formData = {logo: ''};
	uploadedLogo = '';

	constructor(private inputsGenerator: InputsGeneratorService) {
	}

	ngOnInit(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([
			this.primaryColor,
			this.secondaryColor,
			this.headingColor,
			this.textColor,
			this.logo,
		]);
	}

	ngOnChanges(): void {
		if (this.theme) {
			console.log(this.theme)
			this.formGroup.controls.primaryColor.setValue(this.theme.primary_color);
			this.formGroup.controls.secondaryColor.setValue(this.theme.secondary_color);
			this.formGroup.controls.headingColor.setValue(this.theme.heading_color);
			this.formGroup.controls.textColor.setValue(this.theme.text_color);
		}
	}

	// on upload file success get file name
	fileUpdated(data: any): void {
		this.uploadedLogo = data.uploadResponse.file_key;
	}

	onSubmit(): void {
		this.formData = this.formGroup.value;

		if (this.uploadedLogo) {
			this.formData.logo = this.uploadedLogo;
		}
		this.formSubmitted.emit(this.formGroup.value);
	}
}
