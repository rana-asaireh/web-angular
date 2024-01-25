import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { URL_REGEX } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-zoom-settings',
	templateUrl: './zoom-settings.component.html',
	styleUrls: ['./zoom-settings.component.scss'],
})
export class ZoomSettingsComponent implements OnChanges {
	@Input() formGroup!: FormGroup;
	@Input() websiteSettings!: WebsiteSettings;

	constructor() {}

	zoomClientId: DynamicInput = {
		key: 'zoom_client_id',
		label: 'technical_settings.zoom_client_id',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	zoomClientSecret: DynamicInput = {
		key: 'zoom_client_secret',
		label: 'technical_settings.zoom_secret_id',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	zoomApiLink: DynamicInput = {
		key: 'zoom_api_link',
		label: 'technical_settings.zoom_api_link',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		config: {
			custom_error_msg: [''],
		},
		validations: {
			pattern: URL_REGEX,
			exists: true,
		},
	};

	zoomEnabled: DynamicInput = {
		key: 'zoom_enabled',
		label: 'technical_settings.zoom_enabled',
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

	zoomEnabledChanged(value: boolean): void {
		if (value) {
			this.formGroup.get(this.zoomApiLink.key)?.enable();
			this.formGroup.get(this.zoomClientId.key)?.enable();
			this.formGroup.get(this.zoomClientSecret.key)?.enable();
		} else {
			this.formGroup.get(this.zoomApiLink.key)?.disable();
			this.formGroup.get(this.zoomClientId.key)?.disable();
			this.formGroup.get(this.zoomClientSecret.key)?.disable();
		}
	}
	ngOnChanges(changes: SimpleChanges): void {
		if (changes.websiteSettings.currentValue) {
			this.zoomEnabledChanged(this.websiteSettings?.zoom_settings?.enabled);
		}
	}
}
