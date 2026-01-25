import { TranslateService } from '@ngx-translate/core';
import { JobTemplateService } from './../services/job-template.service';
import { Component, OnInit } from '@angular/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { FormGroup, Validators } from '@angular/forms';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobTemplate } from '@shared/models/job-template.model';
import { SystemLanguage } from '@shared/models/system-languages.model';
import { DictionaryLanguagesService } from 'src/app/modules/technical-settings/system-languages/dictionary-languages.service';
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { MAX_INPUT_CHARACTERS_LIMIT } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-job-templates-submit',
	templateUrl: './job-templates-submit.component.html',
	styleUrls: ['./job-templates-submit.component.scss'],
})
export class JobTemplatesSubmitComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	id = '';
	data: any;
	websiteSettings!: WebsiteSettings;
	translations = {};
	selectedLanguage = '';
	currentUserLanguage = '';
	defaultLanguage = '';
	isLoading = false;

	constructor(
		private templateService: JobTemplateService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private router: Router,
		private route: ActivatedRoute,
		private location: Location,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private dictionaryLanguagesService: DictionaryLanguagesService,
	) {}

	ngOnInit(): void {
		this.isLoading = true;
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.getDictionaryDefaultLanguage();
		this.id = this.route.snapshot.params.id;
		if (this.id) {
			this.loadTemplateData();
		} else {
			this.isLoading = false;
		}
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	getDictionaryDefaultLanguage(): void {
		this.dictionaryLanguagesService.getDictionaryDefaultLanguage().subscribe((lang: SystemLanguage) => {
			this.defaultLanguage = lang.abbreviation.toUpperCase();
			this.selectedLanguage = lang.abbreviation.toUpperCase();
		});
	}

	loadTemplateData(): void {
		this.templateService.getTemplate(this.id).subscribe({
			next: (data: JobTemplate) => {
				this.data = data;
				this.translations = data.translations;
				this.isLoading = false;
			},
			error: () => {
				this.isLoading = false;
			},
		});
	}

	formSubmitted(event: any): void {
		this.generateTranslations();
		event = {
			job_code: event.job_code || undefined,
			sector: event.sector || undefined,
			functional_area: event.functional_area || undefined,
			job_requirements: event.job_requirements || undefined,
			job_description: event.job_description || undefined,
			job_title: event.job_title || undefined,
			title: event.title || undefined,
			org_structure: event.org_structure || undefined,
			minimum_education: event.minimum_education || undefined,
			languages: event.languagesKnown || undefined,
			skills: event.skills || undefined,
			years_of_experience_from: event.years_of_experience_from || undefined,
			years_of_experience_to: event.years_of_experience_to || undefined,
			salary_scale_units: Object.values(event.salary_scale_units || {}).filter(Boolean),
			org_structure_units: Object.values(event.org_structure_units || {}).filter(Boolean),
			hiring_managers: Object.keys(event.hiring_managers).map(levelId => {
				return {
					unit_id: event.org_structure_units[levelId],
					admins: event.hiring_managers[levelId],
				};
			}),
			business_partners: Object.keys(event.business_partners).map(levelId => {
				return {
					unit_id: event.org_structure_units[levelId],
					admins: event.business_partners[levelId],
				};
			}),
			approvers: Object.keys(event.approvers).map(levelId => {
				return {
					unit_id: event.org_structure_units[levelId],
					admins: event.approvers[levelId],
				};
			}),
			recruiters: event.recruiters,
			translations: objectWithoutNullableDataV2(this.translations),
		};
		if (!event.years_of_experience_from) {
			// if event.years_of_experience_from is empty set it to null so that BE can detect it as null
			event.years_of_experience_from = null;
		}
		if (!event.years_of_experience_to) {
			// if event.years_of_experience_to is empty set it to null so that BE can detect it as null
			event.years_of_experience_to = null;
		}
		this.isLoading = true;
		if (this.id) {
			this.templateService.update(this.id, event).subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('settings.job_templates.updated_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
					setTimeout(() => {
						this.router.navigate(['/admin/job-templates']);
					}, REDIRECT_AFTER_TIME);
				},
				() => {
					this.isLoading = false;
				},
			);
		} else {
			this.templateService.create(event).subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('settings.job_templates.created_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
					setTimeout(() => {
						this.router.navigate(['/admin/job-templates']);
					}, REDIRECT_AFTER_TIME);
				},
				() => {
					this.isLoading = false;
				},
			);
		}
	}

	goBack(): void {
		this.location.back();
	}

	// TODO:unify the code with job post and handle duplicates
	generateTranslations(): void {
		const formData = this.formGroup.getRawValue();
		this.translations[this.selectedLanguage] = {
			...(formData.job_title && { job_title: formData.job_title }),
			...(formData.job_description && { job_description: formData.job_description }),
			...(formData.job_requirements && { job_requirements: formData.job_requirements }),
		};
	}

	fillTranslations(): void {
		this.formGroup.get('job_title')?.patchValue(this.translations[this.selectedLanguage]?.job_title);
		this.formGroup.get('job_description')?.patchValue(this.translations[this.selectedLanguage]?.job_description);
		this.formGroup.get('job_requirements')?.patchValue(this.translations[this.selectedLanguage]?.job_requirements);
		this.isLoading = false;
	}

	changeLanguage(language: string): void {
		this.isLoading = true;
		if (language !== this.defaultLanguage) {
			this.formGroup.get('job_title')?.setValidators(Validators.maxLength(MAX_INPUT_CHARACTERS_LIMIT));
		} else {
			this.formGroup
				.get('job_title')
				?.setValidators([Validators.required, Validators.maxLength(MAX_INPUT_CHARACTERS_LIMIT)]);
		}
		this.formGroup.get('job_title')?.updateValueAndValidity();
		this.generateTranslations();
		this.selectedLanguage = language?.toUpperCase();
		this.fillTranslations();
	}
}
