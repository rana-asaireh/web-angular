import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { IMAGE_EXTENSIONS } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-website-social-media-form',
	templateUrl: './website-social-media-form.component.html',
	styleUrls: ['./website-social-media-form.component.scss'],
})
export class WebsiteSocialMediaFormComponent implements OnInit, OnChanges {
	@Input() isDisabled = false;
	@Input() canUpdate = false;
	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});
	sharingImage: InputBase<string> = new FileUpload({
		key: 'default_social_sharing_image',
		label: 'settings.website_social_media.sharing_image',
		subLabel: 'settings.theme.upload_square_photo',
		config: {
			hideTopLabel: true,
			accept: 'image/*',
			extensions: IMAGE_EXTENSIONS,
			showPreviewContainer: true,
			fileUploadType: 'with-button',
			uploadButtonLabel: 'settings.website_social_media.sharing_image_button_label',
		},
		validation: { required: true },
	});
	siteTitle: InputBase<string> = new TextBox({
		key: 'main_site_title',
		placeholder: 'others.enter_v2',
		value: '',
		label: 'settings.website_social_media.main_site_title',
		validation: { required: true },
	});
	siteKeywords: InputBase<string> = new Dropdown({
		key: 'site_keywords',
		placeholder: 'others.select',
		label: 'settings.website_social_media.site_keywords',
		options: [],
		config: {
			multiple: true,
			isSearchable: true,
			addTag: true,
			canClearAll: false,
			customTagHint: 'others.press_enter_to_add',
		},
		validation: { required: true },
	});
	siteDescription: InputBase<string> = new TextArea({
		key: 'site_description',
		placeholder: 'others.enter_v2',
		value: '',
		label: 'settings.website_social_media.site_description',
		config: {
			rows: 3,
		},
		validation: { required: true },
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([
			this.siteTitle,
			this.siteKeywords,
			this.siteDescription,
			this.sharingImage,
		]);
	}

	ngOnChanges(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.siteTitle.value = settings.main_site_title;
			this.siteKeywords.options = settings.site_keywords?.map((keyword: string, index: number) => {
				return {
					id: index,
					value: keyword,
					key: keyword,
				};
			});

			this.siteDescription.value = settings.site_description;
			this.sharingImage.value = settings.default_social_sharing_image;
			this.formGroup = this.inputsGenerator.generateFormGroup([
				this.siteTitle,
				this.siteKeywords,
				this.siteDescription,
				this.sharingImage,
			]);
			Promise.resolve().then(() => {
				this.formGroup.patchValue({ site_keywords: settings.site_keywords });
				this.formGroup.controls.default_social_sharing_image.setValue(settings.default_social_sharing_image);
			});
		});
	}

	onSubmit(): void {
		if (this.formGroup.valid) {
			if (this.formGroup.value.site_keywords && this.formGroup.value.site_keywords.length) {
				this.formGroup.value.site_keywords = this.formGroup.value.site_keywords.map((keyword: any) => {
					return keyword.label ? keyword.label : keyword;
				});
			}
			this.formSubmitted.emit(this.formGroup.value);
		}
	}
}
