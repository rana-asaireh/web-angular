import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-shl-settings',
	templateUrl: './shl-settings.component.html',
	styleUrls: ['./shl-settings.component.scss'],
})
export class ShlSettingsComponent implements OnInit, OnChanges {
	@Input() formGroup!: FormGroup;
	@Input() websiteSettings!: WebsiteSettings;

	shlEnabled: DynamicInput = {
		key: 'shl_enabled',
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

	shlApiLink: DynamicInput = {
		key: 'shl_api_link',
		label: 'technical_settings.shl.api_link',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};

	shlCode: DynamicInput = {
		key: 'shl_code',
		label: 'technical_settings.shl.code',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};

	shlPassword: DynamicInput = {
		key: 'shl_password',
		label: 'technical_settings.shl.password',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};

	shlPushbackBaseUrl: DynamicInput = {
		key: 'shl_pushback_base_url',
		label: 'technical_settings.shl.pushback_base_url',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	inputFields: DynamicInput[] = [];

	ngOnInit(): void {
		this.inputFields = [this.shlApiLink, this.shlCode, this.shlPassword, this.shlPushbackBaseUrl];
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.websiteSettings?.currentValue) {
			this.toggleInputs({ value: !!this.websiteSettings?.shl_settings?.enabled });
		}
	}

	toggleInputs({ value }: { value: boolean }): void {
		const action = value ? 'enable' : 'disable';
		this.inputFields.forEach(input => {
			this.formGroup.controls[input.key]?.[action]();
		});
	}
}
