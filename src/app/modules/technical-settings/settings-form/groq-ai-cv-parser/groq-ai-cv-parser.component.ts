import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-groq-ai-cv-parser',
	templateUrl: './groq-ai-cv-parser.component.html',
	styleUrls: ['./groq-ai-cv-parser.component.scss'],
})
export class GroqAiCvParserComponent implements OnInit, OnChanges {
	@Input() formGroup!: FormGroup;
	@Input() websiteSettings!: WebsiteSettings;

	ngOnInit(): void {
		this.formGroup.addControl('groq_ai_cv_parser', new FormGroup({ required_fields: new FormGroup({}) }));
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.websiteSettings.currentValue) {
			this.onEnabledCheckboxUpdated({ value: this.websiteSettings?.groq_ai_cv_parser?.enabled });
		}
	}

	apiLinkInput: DynamicInput = {
		key: 'api_link',
		label: 'technical_settings.api_link',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	apiKeyInput: DynamicInput = {
		key: 'api_key',
		label: 'technical_settings.api_key',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	isGroqAiPrimary: DynamicInput = {
		key: 'use_groq_ai_as_primary',
		label: 'technical_settings.use_groq_ai_as_primary',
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

	get groqAiCvParserSettingsFormGroup(): FormGroup {
		return this.formGroup.get('groq_ai_cv_parser') as FormGroup;
	}

	get groqAiCvParserSettingsRequiredFieldsFormGroup(): FormGroup {
		return this.formGroup.get('groq_ai_cv_parser')?.get('required_fields') as FormGroup;
	}

	onEnabledCheckboxUpdated({ value }: { value: boolean }): void {
		value
			? this.groqAiCvParserSettingsRequiredFieldsFormGroup.enable()
			: this.groqAiCvParserSettingsRequiredFieldsFormGroup.disable();
	}
}
