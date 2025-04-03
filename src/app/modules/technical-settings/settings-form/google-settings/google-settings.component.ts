import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-google-settings',
	templateUrl: './google-settings.component.html',
	styleUrls: ['./google-settings.component.scss'],
})
export class GoogleSettingsComponent implements OnChanges {
	@Input() formGroup!: FormGroup;
	@Input() websiteSettings!: WebsiteSettings;

	googleMeetClientId: DynamicInput = {
		key: 'google_meet_client_id',
		label: 'technical_settings.google_meet_client_id',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	googleMeetClientSecret: DynamicInput = {
		key: 'google_meet_client_secret',
		label: 'technical_settings.google_meet_secret_id',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};

	googleMeetEnabled: DynamicInput = {
		key: 'google_meet_enabled',
		label: 'technical_settings.google_meet_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		validations: {
			exists: true,
		},
		config: {
			isSwitch: true,
			hideTopLabel: true,
		},
	};

	googleMeetCheckboxChanged({ isGoogleMeetEnabled }: { isGoogleMeetEnabled: boolean }): void {
		if (isGoogleMeetEnabled) {
			this.formGroup.get(this.googleMeetClientId.key)?.enable();
			this.formGroup.get(this.googleMeetClientSecret.key)?.enable();
		} else {
			this.formGroup.get(this.googleMeetClientId.key)?.disable();
			this.formGroup.get(this.googleMeetClientSecret.key)?.disable();
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.websiteSettings?.currentValue) {
			this.googleMeetCheckboxChanged({
				isGoogleMeetEnabled: this.websiteSettings?.google_meet_settings?.enabled,
			});
		}
	}
}
