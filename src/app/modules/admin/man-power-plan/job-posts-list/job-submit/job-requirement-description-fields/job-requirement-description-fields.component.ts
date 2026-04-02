import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { AIJobDescriptionResponse, TranslatedJobDescription } from '@shared/models/ai-job-description.model';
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
	generatedDescription?: AIJobDescriptionResponse;
	translatingDescription = false;
	isTranslated = false;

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
			if (fields[fieldKey] === null || fields[fieldKey] === undefined || fields[fieldKey] === '') {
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
			countryOfTheJob,
			functionalArea,
			sector,
			yearsOfExperienceFrom,
			yearsOfExperienceTo,
		} = this.form.getRawValue();
		if (
			!this.validateAiJobDescriptionFields({
				title,
				jobType,
				countryOfTheJob,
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
				country: countryOfTheJob,
				sector,
				functional_area: functionalArea,
				years_of_experience_from: yearsOfExperienceFrom,
				years_of_experience_to: yearsOfExperienceTo,
				title,
				lang: this.selectedLanguage,
			})
			.subscribe(
				(jobDescription: AIJobDescriptionResponse) => {
					if (!jobDescription?.job_description?.overview) {
						this.toastService.showToastMessage({
							message: this.translateService.instant('man_power_plan.no_description_generated'),
							isWarning: true,
						});
						this.generatingDescription = false;
						return;
					}
					this.generatedDescription = jobDescription;
					this.translateService
						.getTranslation(this.selectedLanguage.toLowerCase())
						.subscribe(({ man_power_plan }) => {
							this.form.patchValue({
								[this.jobDescriptionEditorInput.key]: this.aiLLMService.parseAiJobDescription({
									jobDescription: jobDescription.job_description,
									translations: man_power_plan,
								}),
								[this.jobRequirementsEditorInput.key]: this.aiLLMService.parseAiJobRequirements({
									jobRequirements: jobDescription.position,
									translations: man_power_plan,
								}),
							});
							this.generatingDescription = false;
						});
				},
				() => {
					this.generatingDescription = false;
				},
			);
	}

	translateJobDescription(): void {
		if (!this.generatedDescription) {
			return;
		}
		this.translatingDescription = true;
		this.aiLLMService.translateJobDescription(this.generatedDescription).subscribe(
			(translations: TranslatedJobDescription[]) => {
				translations.forEach(({ language, translation }) => {
					this.translateService.getTranslation(language.toLowerCase()).subscribe(({ man_power_plan }) => {
						if (!this.translations[language]) {
							this.translations[language] = {
								job_description: '',
								job_requirements: '',
								title: '',
							};
						}
						this.translations[language].job_requirements = this.aiLLMService.parseAiJobRequirements({
							jobRequirements: translation.position,
							translations: man_power_plan,
						});
						this.translations[language].job_description = this.aiLLMService.parseAiJobDescription({
							jobDescription: translation.job_description,
							translations: man_power_plan,
						});
					});
				});
				this.toastService.showToastMessage({
					message: this.translateService.instant('man_power_plan.job_description_translated_successfully'),
				});
				this.translatingDescription = false;
				this.isTranslated = true;
			},
			() => {
				this.translatingDescription = false;
			},
		);
	}
}
