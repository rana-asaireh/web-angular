import { Component, OnInit } from '@angular/core';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-login-bar',
	templateUrl: './login-bar.component.html',
	styleUrls: ['./login-bar.component.scss'],
})
export class LoginBarComponent implements OnInit {
	isUserLoggedIn = false;
	websiteSettings: WebsiteSettings | undefined;

	constructor(
		private currentUserService: CurrentUserService,
		private websiteSettingService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.isUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
		this.websiteSettingService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}
}
