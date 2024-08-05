import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AbstractControl, FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputBase } from '@shared/components/form-inputs/input-base';

@Component({
	selector: 'hyr-job-templates-translation-fields-form',
	templateUrl: './job-templates-translation-fields-form.component.html',
	styleUrls: ['./job-templates-translation-fields-form.component.scss'],
})
export class JobTemplatesTranslationFieldsFormComponent {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() selectedLanguage = '';
	@Output() changeLanguage = new EventEmitter();
	jobTitle: InputBase<string> = new TextBox({
		key: 'job_title',
		type: 'text',
		label: 'settings.job_templates.job_title',
	});

	jobRequirements: InputBase<string> = new TextArea({
		key: 'job_requirements',
		type: 'text',
		label: 'settings.job_templates.job_requirements',
	});

	jobDescription: InputBase<string> = new TextArea({
		key: 'job_description',
		type: 'text',
		label: 'settings.job_templates.job_description',
	});

	get jobDescriptionField(): AbstractControl {
		return this.formGroup.controls.job_description;
	}

	get jobRequirementsField(): AbstractControl {
		return this.formGroup.controls.job_requirements;
	}

	valueChanged(value: string, field: AbstractControl): void {
		field.setValue(value);
	}
}
