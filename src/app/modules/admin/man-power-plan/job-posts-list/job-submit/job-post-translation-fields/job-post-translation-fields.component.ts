import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-job-post-translation-fields',
	templateUrl: './job-post-translation-fields.component.html',
	styleUrls: ['./job-post-translation-fields.component.scss'],
})
export class JobPostTranslationFieldsComponent {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isFullDetails = false;
	@Input() isDisabled = false;
	@Input() canEditOnPublish = true;
	@Input() isPublish = false;
	@Input() selectedLanguage = '';
	@Input() isLoading = false;
	@Input() visibilityFormStatus: { [key: string]: boolean } = {};
	@Input() websiteSettings!: WebsiteSettings;
	@Output() changeLanguage = new EventEmitter<any>();

	title: InputBase<string> = new TextBox({
		key: 'title',
		label: 'man_power_plan.job_title',
		config: {
			inputClasses: 'mb-3',
			labelSize: 'fs-15',
		},
	});
}
