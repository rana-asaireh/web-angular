import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-groq-ai-cv-parser',
	templateUrl: './groq-ai-cv-parser.component.html',
	styleUrls: ['./groq-ai-cv-parser.component.scss'],
})
export class GroqAiCvParserComponent implements OnInit {
	@Input() formGroup!: FormGroup;

	ngOnInit(): void {
		this.formGroup.addControl('groq_ai_cv_parser', new FormGroup({ required_fields: new FormGroup({}) }));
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

	get groqAiCvParserSettingsRequiredFieldsFormGroup(): FormGroup {
		return this.formGroup.get('groq_ai_cv_parser')?.get('required_fields') as FormGroup;
	}
}
