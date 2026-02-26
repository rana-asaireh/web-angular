import { Component, OnInit } from '@angular/core';
import { AuthService } from '@modules/auth/auth.service';
import { GOOGLE_TAGS_EVENTS } from '@shared/constants/google-tags-manager';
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
	GOOGLE_TAGS_EVENTS = GOOGLE_TAGS_EVENTS;
	isSignUpShown = false;
	signupRoute = '';
	constructor(
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private authService: AuthService,
	) {}

	ngOnInit(): void {
		this.isUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.isSignUpShown = this.websiteSettings?.login_and_signup_section_visibility;
		this.signupRoute = this.authService.getSignupRoute({
			isMultiEmployerEnabled: this.websiteSettings?.multi_employer_enabled,
		});
	}

	pushDataLayer({ event }: { event: Event }): void {
		const target = event.target as HTMLElement;
		this.currentUserService.pushDataLayer({
			event: GOOGLE_TAGS_EVENTS.NAVIGATION_BAR_CLICK,
			click_text: target.innerText,
		});
	}
}
