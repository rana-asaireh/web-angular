import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { MICROSOFT_SEND_INTERVIEW_TIME } from '@shared/constants/website-settings';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-microsoft-settings',
	templateUrl: './microsoft-settings.component.html',
	styleUrls: ['./microsoft-settings.component.scss'],
})
export class MicrosoftSettingsComponent implements OnChanges {
	@Input() formGroup!: FormGroup;
	@Input() websiteSettings!: WebsiteSettings;

	microsoftEnabled: DynamicInput = {
		key: 'microsoft_enabled',
		label: 'technical_settings.microsoft.enabled',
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

	microsoftApiLink: DynamicInput = {
		key: 'microsoft_api_link',
		label: 'technical_settings.microsoft.api_link_v1',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};

	microsoftClientId: DynamicInput = {
		key: 'microsoft_client_id',
		label: 'technical_settings.microsoft.client_id',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};

	microsoftScope: DynamicInput = {
		key: 'microsoft_scope',
		label: 'technical_settings.microsoft.scope',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};

	microsoftClientSecret: DynamicInput = {
		key: 'microsoft_client_secret',
		label: 'technical_settings.microsoft.client_secret',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};

	microsoftSendInterviewTime: DynamicInput = {
		key: 'microsoft_send_interview_time',
		label: 'technical_settings.microsoft.send_interview_time',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: Object.values(MICROSOFT_SEND_INTERVIEW_TIME).map((value: string) => {
			return {
				_id: value,
				option: `technical_settings.microsoft.${value}`,
			};
		}),
		validations: {
			exists: true,
		},
	};

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.websiteSettings?.currentValue) {
			this.microsoftEnabledChanged(!!this.websiteSettings?.microsoft_settings?.enabled);
		}
	}

	microsoftEnabledChanged(value: boolean): void {
		if (value) {
			this.formGroup.controls[this.microsoftApiLink.key].enable();
			this.formGroup.controls[this.microsoftScope.key].enable();
			this.formGroup.controls[this.microsoftClientId.key].enable();
			this.formGroup.controls[this.microsoftClientSecret.key].enable();
			this.formGroup.controls[this.microsoftSendInterviewTime.key].enable();
		} else {
			this.formGroup.controls[this.microsoftApiLink.key]?.disable();
			this.formGroup.controls[this.microsoftScope.key]?.disable();
			this.formGroup.controls[this.microsoftClientId.key]?.disable();
			this.formGroup.controls[this.microsoftClientSecret.key]?.disable();
			this.formGroup.controls[this.microsoftSendInterviewTime.key]?.disable();
		}
	}
}
