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

	isSignUpShown = false;
	constructor(
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.isUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
		this.loadWebsiteSettings();
	}

	loadWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((data: WebsiteSettings) => {
			this.isSignUpShown = data?.login_and_signup_section_visibility;
			this.websiteSettings = data;
		});
	}
}
