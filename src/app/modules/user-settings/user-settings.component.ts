import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { USER_TYPES } from '@shared/constants/users';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-user-settings',
	templateUrl: './user-settings.component.html',
	styleUrls: ['./user-settings.component.scss'],
})
export class UserSettingsComponent implements OnInit {
	USER_TYPES = USER_TYPES;
	websiteSettings!: WebsiteSettings;
	isSiteEmployer = false;

	constructor(
		public router: Router,
		public currentUserService: CurrentUserService,
		private websiteSettingService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.websiteSettingService.websiteSettingsObservable$.subscribe((data: WebsiteSettings) => {
			this.websiteSettings = data;
		});
		this.isSiteEmployer = this.currentUserService.isSiteEmployer();
	}
}
