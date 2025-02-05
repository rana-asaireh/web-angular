import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormGroup, Validators } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { LogoTheme } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { IMAGE_EXTENSIONS, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { DictionaryLanguagesService } from 'src/app/modules/technical-settings/system-languages/dictionary-languages.service';
import { SystemLanguage } from '@shared/models/system-languages.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';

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
	defaultLanguage = '';
	selectedLanguage = '';
	logoData!: LogoTheme;
	logo: DynamicInput = {
		key: 'logo',
		label: 'settings.theme.logo',
		subLabel: 'settings.theme.upload_high_quality_photo',
		type: INPUT_BUILDER_TYPES.UPLOAD,
		config: {
			hideTopLabel: true,
			accept: 'image/*',
			extensions: IMAGE_EXTENSIONS,
			showPreviewContainer: true,
			fileUploadType: 'with-button',
			isUploadedFilePublic: true,
		},
		validations: { exists: true },
	};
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
			isUploadedFilePublic: true,
		},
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
		private dictionaryLanguagesService: DictionaryLanguagesService,
		private toastService: ToastService,
		private translationService: TranslateService,
	) {}

	ngOnInit(): void {
		this.getDefaultLanguage();
		this.getWebsiteSettings();
	}

	getWebsiteSettings(): void {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.primaryColor.value = websiteSettings.primary_color;
		this.secondaryColor.value = websiteSettings.secondary_color;
		this.headingColor.value = websiteSettings.heading_color;
		this.textColor.value = websiteSettings.text_color;
		this.favIcon.value = websiteSettings.favicon;
		this.favIcon = { ...this.favIcon };
		this.formGroup = this.inputsGenerator.generateFormGroup([
			this.primaryColor,
			this.secondaryColor,
			this.headingColor,
			this.textColor,
			this.favIcon,
		]);
		if (websiteSettings.logo) {
			this.logoData = websiteSettings.logo;
			this.logo.answer = [websiteSettings.logo?.translations?.[this.selectedLanguage]];
			this.logoForm?.patchValue(websiteSettings.logo?.translations?.[this.selectedLanguage]);
		}
		this.formGroup.controls.favicon.setValue(websiteSettings.favicon);
	}

	get logoForm(): AbstractControl {
		return this.formGroup?.controls?.logo;
	}

	getDefaultLanguage(): void {
		this.dictionaryLanguagesService.getDictionaryDefaultLanguage().subscribe((lang: SystemLanguage) => {
			this.defaultLanguage = lang.abbreviation.toUpperCase();
			this.selectedLanguage = lang.abbreviation.toUpperCase();
			this.changeLanguage(this.selectedLanguage);
		});
	}

	changeLanguage(language: string) {
		this.selectedLanguage = language;
		if (this.selectedLanguage === this.defaultLanguage) {
			this.logoForm?.addValidators(Validators.required);
		} else {
			this.logoForm?.clearValidators();
		}

		this.logoForm.updateValueAndValidity();
		this.logo = {
			...this.logo,
			answer: [this.logoData.translations?.[language]],
			validations: { exists: this.selectedLanguage === this.defaultLanguage },
		};
		this.logoForm?.patchValue(this.logoData?.translations?.[language]);
	}

	updateLogo($event: any): void {
		const fileKey = $event.uploadResponse.file_key;
		if (this.selectedLanguage === this.defaultLanguage) {
			this.logoData.logo = fileKey;
		}
		this.logoData.translations[this.selectedLanguage] = fileKey;
	}

	removeLogo(): void {
		delete this.logoData?.translations?.[this.selectedLanguage];
	}

	onSubmit(): void {
		if (this.formGroup.valid) {
			if (this.logoData?.translations?.[this.defaultLanguage]) {
				this.formSubmitted.emit({ ...this.formGroup.value, logo: this.logoData });
			} else {
				this.toastService.show(this.translationService.instant('settings.theme.you_should_upload'), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			}
		}
	}
}
