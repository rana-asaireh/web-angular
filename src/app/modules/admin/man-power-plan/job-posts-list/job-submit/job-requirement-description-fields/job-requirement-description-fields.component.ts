import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { AIJobDescription, TranslatedJobDescription } from '@shared/models/ai-job-description.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FieldsTranslations } from '@shared/models/job-post.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { AILLMService } from '@shared/services/ai-llm.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';

@Component({
	selector: 'hyr-job-requirement-description-fields',
	templateUrl: './job-requirement-description-fields.component.html',
	styleUrls: ['./job-requirement-description-fields.component.scss'],
})
export class jobRequirementDescriptionFieldsComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isDisabled = false;
	@Input() canEditOnPublish = true;
	@Input() isPublish = false;
	@Input() selectedLanguage = '';
	@Input() visibilityFormStatus: { [key: string]: boolean } = {};
	@Input() required = true;
	@Input() translations: FieldsTranslations = {};
	@Input() websiteSettings!: WebsiteSettings;
	@Input() isPrimaryLanguage = true;
	generatingDescription = false;
	jobRequirementsEditorInput!: DynamicInput;
	jobDescriptionEditorInput!: DynamicInput;
	generatedDescription?: AIJobDescription;
	translatingDescription = false;

	constructor(
		private aiLLMService: AILLMService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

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

	validateAiJobDescriptionFields(fields: { [key: string]: unknown }): boolean {
		let isValid = true;

		Object.keys(fields).forEach(fieldKey => {
			if (!fields[fieldKey]) {
				const fieldInput = this.form.get(fieldKey);
				fieldInput?.setErrors({ required: true });
				fieldInput?.markAsTouched();
				isValid = false;
			}
		});

		return isValid;
	}

	generateAiDescription(): void {
		const {
			title,
			jobType,
			country,
			functionalArea,
			sector,
			yearsOfExperienceFrom,
			yearsOfExperienceTo,
		} = this.form.getRawValue();
		if (
			!this.validateAiJobDescriptionFields({
				title,
				jobType,
				country,
				functionalArea,
				sector,
				yearsOfExperienceFrom,
				yearsOfExperienceTo,
			})
		) {
			this.form.updateValueAndValidity();
			scrollToFirstInvalidControl();
			return;
		}

		this.generatingDescription = true;
		this.aiLLMService
			.generateAiJobDescription({
				job_type: jobType,
				country,
				sector,
				functional_area: functionalArea,
				years_of_experience_from: yearsOfExperienceFrom,
				years_of_experience_to: yearsOfExperienceTo,
				title,
				lang: this.selectedLanguage,
			})
			.subscribe(
				({ job_description }) => {
					this.generatedDescription = job_description;
					this.form.patchValue({
						[this.jobDescriptionEditorInput.key]: this.aiLLMService.parseAiJobDescription(job_description),
					});
					this.generatingDescription = false;
				},
				() => {
					this.generatingDescription = false;
				},
			);
	}

	translateJobDescription(): void {
		const jobDescription = this.form.get(this.jobDescriptionEditorInput.key)?.value;
		if (!jobDescription) {
			return;
		}

		this.translatingDescription = true;
		this.aiLLMService
			.translateJobDescription({
				job_description: jobDescription,
			})
			.subscribe(
				(translations: TranslatedJobDescription[]) => {
					translations.forEach(({ language, translation }) => {
						if (!this.translations[language]) {
							this.translations[language] = {
								job_description: '',
								job_requirements: '',
								title: '',
							};
						}
						this.translations[language].job_description = translation.job_description;
					});
					this.toastService.showToastMessage({
						message: this.translateService.instant(
							'man_power_plan.job_description_translated_successfully',
						),
					});
					this.translatingDescription = false;
				},
				() => {
					this.translatingDescription = false;
				},
			);
	}
}
