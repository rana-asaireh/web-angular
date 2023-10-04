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
		private localizedDate: LocalizedDatePipe,
		private currentUser: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(settings => {
			this.websiteSettings = settings;
		});
	}
}
