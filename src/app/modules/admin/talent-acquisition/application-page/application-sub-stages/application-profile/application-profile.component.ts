import { Component, Input, OnInit } from '@angular/core';
import { Profile } from '@shared/models/profile.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ProfileSchemaService } from '@v2/profile-v2/schemas/profile-schema.service';
import { ProfileService } from '@v2/profile-v2/services/profile.service';

@Component({
	selector: 'hyr-application-profile',
	templateUrl: './application-profile.component.html',
	styleUrls: ['./application-profile.component.scss'],
})
export class ApplicationProfileComponent implements OnInit {
	@Input() fields!: Profile;
	websiteSettings!: WebsiteSettings;
	schema = this.profileSchemaService.getProfileSchema(true);
	schemaUtils = this.profileService.getProfileSchemaUtils();

	constructor(
		public currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private profileService: ProfileService,
		private profileSchemaService: ProfileSchemaService,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(settings => {
			this.websiteSettings = settings;
		});
	}

	actionLookup($event: { actionKey?: string; fileKey?: string }): void {
		this.schemaUtils?.actions?.[$event?.actionKey ?? '']?.($event?.fileKey);
	}
}
