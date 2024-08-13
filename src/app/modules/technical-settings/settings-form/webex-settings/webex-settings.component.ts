import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { URL_REGEX } from '@shared/constants/regex';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-webex-settings',
	templateUrl: './webex-settings.component.html',
	styleUrls: ['./webex-settings.component.scss'],
})
export class WebexSettingsComponent implements OnChanges {
	@Input() formGroup!: FormGroup;
	@Input() websiteSettings!: WebsiteSettings;
	webexClientId: DynamicInput = {
		key: 'webex_client_id',
		label: 'technical_settings.webex_client_id',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	webexClientSecret: DynamicInput = {
		key: 'webex_client_secret',
		label: 'technical_settings.webex_secret_id',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	webexApiLink: DynamicInput = {
		key: 'webex_api_link',
		label: 'technical_settings.webex_api_link',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			pattern: URL_REGEX,
			exists: true,
		},
	};
	webexScope: DynamicInput = {
		key: 'webex_scope',
		label: 'technical_settings.webex_scope',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	webexEnabled: DynamicInput = {
		key: 'webex_enabled',
		label: 'technical_settings.webex_enabled',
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

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.websiteSettings.currentValue) {
			this.webexEnabledChanged({ value: this.websiteSettings?.webex_settings?.enabled });
		}
	}

	webexEnabledChanged({ value }: { value: boolean }): void {
		if (value) {
			this.formGroup.get(this.webexApiLink.key)?.enable();
			this.formGroup.get(this.webexClientId.key)?.enable();
			this.formGroup.get(this.webexClientSecret.key)?.enable();
			this.formGroup.get(this.webexScope.key)?.enable();
		} else {
			this.formGroup.get(this.webexApiLink.key)?.disable();
			this.formGroup.get(this.webexClientId.key)?.disable();
			this.formGroup.get(this.webexClientSecret.key)?.disable();
			this.formGroup.get(this.webexScope.key)?.disable();
		}
	}
}
