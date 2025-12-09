import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-inviews-settings',
	templateUrl: './inviews-settings.component.html',
	styleUrls: ['./inviews-settings.component.scss'],
})
export class InviewsSettingsComponent implements OnChanges {
	@Input() formGroup!: FormGroup;
	@Input() websiteSettings!: WebsiteSettings;

	inviewsEnabled: DynamicInput = {
		key: 'inviews_enabled',
		label: 'technical_settings.enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		validations: {
			exists: true,
		},
		config: {
			isSwitch: true,
			switchSize: 'sm',
			hideTopLabel: true,
		},
	};

	inviewsApiLink: DynamicInput = {
		key: 'inviews_api_link',
		label: 'technical_settings.inviews.api_link_v1',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	inviewsPublicLink: DynamicInput = {
		key: 'inviews_public_link',
		label: 'technical_settings.inviews.inviews_public_link',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};

	inviewsClientId: DynamicInput = {
		key: 'inviews_secret_key',
		label: 'technical_settings.inviews.secret_key',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.websiteSettings?.currentValue) {
			this.inviewsEnabledChanged(!!this.websiteSettings?.inviews_settings?.enabled);
		}
	}

	inviewsEnabledChanged(value: boolean): void {
		const inviewsApiLink = this.formGroup.controls[this.inviewsApiLink.key];
		const inviewsPublicLink = this.formGroup.controls[this.inviewsPublicLink.key];
		const inviewsClientId = this.formGroup.controls[this.inviewsClientId.key];
		if (value) {
			inviewsApiLink?.enable();
			inviewsPublicLink?.enable();
			inviewsClientId?.enable();
		} else {
			inviewsApiLink?.disable();
			inviewsPublicLink?.disable();
			inviewsClientId?.disable();
		}
	}
}
