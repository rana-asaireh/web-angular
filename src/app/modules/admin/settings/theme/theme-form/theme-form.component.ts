import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { IMAGE_EXTENSIONS } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-theme-form',
	templateUrl: './theme-form.component.html',
	styleUrls: ['./theme-form.component.scss'],
})
export class ThemeFormComponent implements OnInit {
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() isDisabled = false;
	@Input() canUpdate = false;
	formGroup: FormGroup = new FormGroup({});
	logo: InputBase<string> = new FileUpload({
		key: 'logo',
		label: 'settings.theme.logo',
		subLabel: 'settings.theme.upload_high_quality_photo',
		config: {
			hideTopLabel: true,
			accept: 'image/*',
			extensions: IMAGE_EXTENSIONS,
			showPreviewContainer: true,
			fileUploadType: 'with-button',
		},
		validation: { required: true },
	});
	favIcon: InputBase<string> = new FileUpload({
		key: 'favicon',
		label: 'settings.theme.fav_icon',
		subLabel: 'settings.theme.upload_square_photo',
		config: {
			hideTopLabel: true,
			accept: 'image/*',
			extensions: IMAGE_EXTENSIONS,
			showPreviewContainer: true,
			fileUploadType: 'with-button',
		},
		validation: { required: true },
	});
	primaryColor: InputBase<string> = new TextBox({
		key: 'primaryColor',
		type: 'color',
		value: '#3177f6',
		label: 'settings.theme.primary_color',
		config: {
			hideTopLabel: true,
		},
	});
	secondaryColor: InputBase<string> = new TextBox({
		key: 'secondaryColor',
		type: 'color',
		value: '#594bcd',
		label: 'settings.theme.secondary_color',
		config: {
			hideTopLabel: true,
		},
	});
	headingColor: InputBase<string> = new TextBox({
		key: 'headingColor',
		type: 'color',
		value: '#333333',
		label: 'settings.theme.heading_color',
		config: {
			hideTopLabel: true,
		},
	});
	textColor: InputBase<string> = new TextBox({
		key: 'textColor',
		type: 'color',
		value: '#808d93',
		label: 'settings.theme.text_color',
		config: {
			hideTopLabel: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.primaryColor.value = settings.primary_color;
			this.secondaryColor.value = settings.secondary_color;
			this.headingColor.value = settings.heading_color;
			this.textColor.value = settings.text_color;
			this.logo.value = settings.logo;
			this.favIcon.value = settings.favicon;
			this.logo = { ...this.logo };
			this.favIcon = { ...this.favIcon };
			this.formGroup = this.inputsGenerator.generateFormGroup([
				this.primaryColor,
				this.secondaryColor,
				this.headingColor,
				this.textColor,
				this.logo,
				this.favIcon,
			]);
			this.formGroup.controls.logo.setValue(settings.logo);
			this.formGroup.controls.favicon.setValue(settings.favicon);
		});
	}

	onSubmit(): void {
		if (this.formGroup.valid) {
			this.formSubmitted.emit(this.formGroup.value);
		}
	}
}
