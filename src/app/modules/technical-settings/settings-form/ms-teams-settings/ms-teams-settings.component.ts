import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-ms-teams-settings',
	templateUrl: './ms-teams-settings.component.html',
	styleUrls: ['./ms-teams-settings.component.scss'],
})
export class MsTeamsSettingsComponent implements OnChanges {
	@Input() formGroup!: FormGroup;
	@Input() websiteSettings!: WebsiteSettings;

	msTeamsEnabled: DynamicInput = {
		key: 'msteams_enabled',
		label: 'technical_settings.microsoft_teams.enabled',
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

	msTeamsApiLink: DynamicInput = {
		key: 'msteams_api_link',
		label: 'technical_settings.microsoft_teams.api_link_v1',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};

	msTeamsClientId: DynamicInput = {
		key: 'msteams_client_id',
		label: 'technical_settings.microsoft_teams.client_id',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};

	msTeamsAuthority: DynamicInput = {
		key: 'msteams_authority',
		label: 'technical_settings.microsoft_teams.authority',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};

	msTeamsEnabledChanged(value: boolean): void {
		if (value) {
			this.formGroup.get(this.msTeamsApiLink.key)?.enable();
			this.formGroup.get(this.msTeamsClientId.key)?.enable();
			this.formGroup.get(this.msTeamsAuthority.key)?.enable();
		} else {
			this.formGroup.get(this.msTeamsApiLink.key)?.disable();
			this.formGroup.get(this.msTeamsClientId.key)?.disable();
			this.formGroup.get(this.msTeamsAuthority.key)?.disable();
		}
	}

	ngOnChanges(change: SimpleChanges): void {
		if (change.websiteSettings.currentValue) {
			this.msTeamsEnabledChanged(this.websiteSettings.msteams_settings?.enabled);
		}
	}
}
