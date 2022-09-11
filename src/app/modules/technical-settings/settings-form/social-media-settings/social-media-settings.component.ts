import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-social-media-settings',
	templateUrl: './social-media-settings.component.html',
	styleUrls: ['./social-media-settings.component.scss'],
})
export class SocialMediaSettingsComponent implements OnChanges {
	@Input() websiteSettings!: WebsiteSettings;
	@Output() updateValue = new EventEmitter<any>();
	socialMediaFormGroup = new FormGroup({});
	showFacebook: DynamicInput = {
		key: 'show_facebook_icon',
		label: 'technical_settings.show_facebook_icon',
		validations: {
			exists: true,
		},
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	showTwitter: DynamicInput = {
		key: 'show_twitter_icon',
		label: 'technical_settings.show_twitter_icon',
		validations: {
			exists: true,
		},
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	showWhatsapp: DynamicInput = {
		key: 'show_whatsapp_icon',
		label: 'technical_settings.show_whatsapp_icon',
		validations: {
			exists: true,
		},
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	showLinkedin: DynamicInput = {
		key: 'show_linkedIn_icon',
		label: 'technical_settings.show_linkedIn_icon',
		validations: {
			exists: true,
		},
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	showEmail: DynamicInput = {
		key: 'show_email_icon',
		label: 'technical_settings.show_email_icon',
		validations: {
			exists: true,
		},
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	showGulf: DynamicInput = {
		key: 'show_gulf_icon',
		label: 'technical_settings.show_gulf_icon',
		validations: {
			exists: true,
		},
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};

	constructor() {}

	ngOnChanges(): void {
		if (Object.entries(this.websiteSettings).length !== 0) {
			this.socialMediaFormGroup.patchValue(this.websiteSettings.social_media);
		}
	}
}
