import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Profile } from '@shared/models/profile.model';
import { Tag } from '@shared/models/tag.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { AgePipe } from '@shared/pipes/age.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { schema } from '@v2/profile-v2/schemas/schema';
import { ProfileService } from '@v2/profile-v2/services/profile.service';
import { TagsService } from '@v2/profile-v2/services/tags.service';
import { Translation } from '@shared/models/translations.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { isObject } from '@shared/scripts/ng-select/value-utils';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';

@Component({
	selector: 'hyr-application-profile',
	templateUrl: './application-profile.component.html',
	styleUrls: ['./application-profile.component.scss'],
})
export class ApplicationProfileComponent implements OnInit {
	@Input() fields!: Profile;
	websiteSettings!: WebsiteSettings;
	schema = schema;
	schemaUtils = {
		apiCalls: {
			professionalInformation: (data: { [key: string]: string }, index: number) =>
				this.apiCallFunctionTemplate('submitProfessionalInformation', 'professional_information', data, index),
			personalInformation: (data: { [key: string]: string }, index: number) =>
				this.apiCallFunctionTemplate('submitPersonalInformation', 'personal_information', data, index),
			workExperiences: (data: { [key: string]: { [key: string]: string }[] }, index: number) =>
				this.apiCallFunctionTemplate('submitWorkExperiences', 'work_experiences', data, index),
			education: (data: { [key: string]: { [key: string]: string }[] }, index: number) =>
				this.apiCallFunctionTemplate('submitEducation', 'education', data, index),
			certificates: (data: { [key: string]: { [key: string]: string }[] }, index: number) =>
				this.apiCallFunctionTemplate('submitCertificates', 'certificates', data, index),
			tags: (data: { tags: any }, index: number) => {
				const formattedTags: { tags: { name: string }[] } = { tags: [] };
				data.tags = [...data.tags, ...(this.fields.tags.filter(item => item.created_by_employer) || [])];
				formattedTags.tags = data.tags?.map((tag: Tag | { label: string }) => {
					if (isObject(tag) && 'label' in tag) {
						tag = tag as { label: string };
						return { name: tag.label };
					}
					if (isObject(tag) && 'name' in tag) {
						return { name: tag.name };
					}
					return { name: tag };
				});
				this.apiCallFunctionTemplate('submitTags', 'tags', formattedTags, index);
			},
			summary: (data: { [key: string]: string }, index: number) =>
				this.apiCallFunctionTemplate('submitSummary', 'other_information', data, index),
			customSection: (data: { [key: string]: string }, index: number) =>
				this.apiCallFunctionTemplate('updateCustomField', 'other_information', data, index),
		},
		pipe: {
			age: (data: string) => this.agePipe.transform(data),
			date: (key: string, field: any) => {
				if (key !== 'end_date') {
					return field?.[key]
						? this.localizedDate.transform([field?.[key]], 'mediumDate')
						: 'others.not_found';
				} else {
					if ((field?.currently_working || field.currently_studying) && field.start_date) {
						return 'others.present';
					}
					return field?.[key]
						? this.localizedDate.transform([field?.[key]], 'mediumDate')
						: 'others.not_found';
				}
			},
			language: (langs: [string | { language: unknown; level: string }]) => {
				let text = '';
				langs?.forEach((lang: any, index: number) => {
					text +=
						(index ? ', ' : '') +
						(lang?.language?.translations?.[this.currentUser.getCurrentLanguage().toUpperCase()]
							?.job_seeker || lang?.language?.job_seeker) +
						' (' +
						this.translateService.instant('job_seeker.' + lang.level) +
						')';
				});
				return text || 'others.not_found';
			},
			text: (data: { translations: Translation; name: string }) => {
				return (
					data?.translations?.[this.currentUser.getCurrentLanguage().toUpperCase()]?.job_seeker ||
					data?.translations?.[this.currentUser.getCurrentLanguage().toUpperCase()]?.name ||
					data?.name ||
					data ||
					'others.not_found'
				);
			},
			booleanType: (data: boolean) => {
				return data
					? this.translateService.instant('job_seeker.yes')
					: this.translateService.instant('job_seeker.no');
			},
			rolesAndResponsibilities: (rolesAndResponsibilities: string[]) => {
				if (rolesAndResponsibilities.length === 1) {
					rolesAndResponsibilities[0] = rolesAndResponsibilities[0].replace(/^\s+|\s+$/g, '');
					return rolesAndResponsibilities[0].split('\n');
				} else if (rolesAndResponsibilities.length) {
					return rolesAndResponsibilities;
				}
				return 'others.not_found';
			},
		},
		dataSource: {
			tags: (field: DynamicInput) =>
				this.tagsService.get().subscribe((result: Tag[]) => {
					field.options =
						result?.map((item: Tag) => {
							return {
								_id: item.name + '',
								option: item.name,
								label: item.name,
							};
						}) || [];
				}),
		},
		actions: {
			downloadFile: (fileKey: string) => this.profileService.downloadORViewFile(fileKey, this.route, this.router),
		},
		changeApiValue: {
			tags: (value: Tag[]) => {
				return value;
			},
		},
	};

	constructor(
		public currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private router: Router,
		private route: ActivatedRoute,
		private profileService: ProfileService,
		private agePipe: AgePipe,
		private translateService: TranslateService,
		private tagsService: TagsService,
		private toastService: ToastService,
		private localizedDate: LocalizedDatePipe,
		private currentUser: CurrentUserService,
	) {}

	ngOnInit(): void {
		console.log('fields', this.fields);
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(settings => {
			this.websiteSettings = settings;
		});
	}

	apiCallFunctionTemplate(apiName: string, messageName: string, data: unknown, _: number): void {
		this.profileService?.[apiName](data).subscribe(() => {
			this.showToastMessage(messageName);
		});
	}
	showToastMessage(sectionName: string): void {
		this.toastService.show('job_seeker.' + sectionName + '_update_success', {
			classname: 'bg-success text-light',
		});
	}
}
