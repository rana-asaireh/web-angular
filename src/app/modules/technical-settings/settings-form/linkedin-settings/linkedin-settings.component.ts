import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { URL_REGEX } from '@shared/constants/regex';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
@Component({
	selector: 'hyr-linkedin-settings',
	templateUrl: './linkedin-settings.component.html',
	styleUrls: ['./linkedin-settings.component.scss'],
})
export class LinkedinSettingsComponent implements OnChanges {
	@Input() formGroup!: FormGroup;
	@Input() websiteSettings!: WebsiteSettings;

	linkedinCompanyId: DynamicInput = {
		key: 'linkedin_job_posting_company_id',
		label: 'technical_settings.linkedin_company_id',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};

	linkedinCompanyUrl: DynamicInput = {
		key: 'linkedin_job_posting_url',
		label: 'technical_settings.linkedin_company_url',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
			pattern: URL_REGEX,
		},
	};

	linkedinEnabled: DynamicInput = {
		key: 'linkedin_job_posting_enabled',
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

	linkedinCheckboxChanged({ isLinkedinEnabled }: { isLinkedinEnabled: boolean }): void {
		if (isLinkedinEnabled) {
			this.formGroup.get(this.linkedinCompanyId.key)?.enable();
			this.formGroup.get(this.linkedinCompanyUrl.key)?.enable();
		} else {
			this.formGroup.get(this.linkedinCompanyId.key)?.disable();
			this.formGroup.get(this.linkedinCompanyUrl.key)?.disable();
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.websiteSettings?.currentValue) {
			this.linkedinCheckboxChanged({
				isLinkedinEnabled: this.websiteSettings?.linkedin_job_posting_settings?.enabled,
			});
		}
	}
}
