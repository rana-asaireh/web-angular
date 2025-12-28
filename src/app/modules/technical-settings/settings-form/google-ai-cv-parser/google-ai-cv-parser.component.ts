import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES, MAX_INPUT_CHARACTERS_LONG_LIMIT } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-google-ai-cv-parser',
	templateUrl: './google-ai-cv-parser.component.html',
	styleUrls: ['./google-ai-cv-parser.component.scss'],
})
export class GoogleAiCvParserComponent implements OnInit, OnChanges {
	@Input() formGroup!: FormGroup;
	@Input() websiteSettings!: WebsiteSettings;

	ngOnInit(): void {
		this.formGroup.addControl('google_ai_cv_parser', new FormGroup({ required_fields: new FormGroup({}) }));
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.websiteSettings.currentValue) {
			this.onEnabledCheckboxUpdated({ value: this.websiteSettings?.google_ai_cv_parser?.enabled });
		}
	}

	projectId: DynamicInput = {
		key: 'project_id',
		label: 'technical_settings.project_id',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	clientEmail: DynamicInput = {
		key: 'client_email',
		label: 'technical_settings.client_email',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	location: DynamicInput = {
		key: 'location',
		label: 'technical_settings.location',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	processorId: DynamicInput = {
		key: 'processor_id',
		label: 'technical_settings.processor_id',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	privateKey: DynamicInput = {
		key: 'private_key',
		label: 'technical_settings.private_key',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		validations: {
			exists: true,
			max: MAX_INPUT_CHARACTERS_LONG_LIMIT,
		},
		config: { rows: 5 },
	};
	isGoogleAiPrimary: DynamicInput = {
		key: 'use_google_ai_as_primary',
		label: 'technical_settings.use_google_ai_as_primary',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		validations: {
			exists: true,
		},
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	enabledCheckbox: DynamicInput = {
		key: 'enabled',
		label: 'technical_settings.enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		validations: {
			exists: true,
		},
		config: {
			isSwitch: true,
			hideTopLabel: true,
		},
	};

	get googleAiCvParserSettingsFormGroup(): FormGroup {
		return this.formGroup.get('google_ai_cv_parser') as FormGroup;
	}

	get googleAiCvParserSettingsRequiredFieldsFormGroup(): FormGroup {
		return this.formGroup.get('google_ai_cv_parser')?.get('required_fields') as FormGroup;
	}

	onEnabledCheckboxUpdated({ value }: { value: boolean }): void {
		value
			? this.googleAiCvParserSettingsRequiredFieldsFormGroup.enable()
			: this.googleAiCvParserSettingsRequiredFieldsFormGroup.disable();
	}
}
