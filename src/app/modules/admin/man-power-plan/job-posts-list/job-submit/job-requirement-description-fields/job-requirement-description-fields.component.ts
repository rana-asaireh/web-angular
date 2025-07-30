import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-job-requirement-description-fields',
	templateUrl: './job-requirement-description-fields.component.html',
	styleUrls: ['./job-requirement-description-fields.component.scss'],
})
export class jobRequirementDescriptionFieldsComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isFullDetails = false;
	@Input() isDisabled = false;
	@Input() canEditOnPublish = true;
	@Input() isPublish = false;
	@Input() selectedLanguage = '';
	@Input() visibilityFormStatus: { [key: string]: boolean } = {};
	@Input() required = true;

	jobRequirementsEditorInput!: DynamicInput;
	jobDescriptionEditorInput!: DynamicInput;

	ngOnInit(): void {
		this.jobRequirementsEditorInput = this.getEditorInput({ key: 'jobRequirements' });
		this.jobDescriptionEditorInput = this.getEditorInput({ key: 'jobDescription' });
	}

	getEditorInput({ key }: { key: string }): DynamicInput {
		return {
			key,
			placeholder: '',
			label: '',
			type: INPUT_BUILDER_TYPES.EDITOR,
			config: {
				editorConfig: {
					excludedButtons: ['code'],
				},
			},
			validations: {
				exists: this.required,
			},
		};
	}
}
