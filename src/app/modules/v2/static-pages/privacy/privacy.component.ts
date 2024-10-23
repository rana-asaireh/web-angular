import { Component, OnInit } from '@angular/core';
import { DYNAMIC_PAGES_CODES } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DynamicPageService } from '../services/dynamic-page.service';

@Component({
	selector: 'hyr-privacy',
	templateUrl: './privacy.component.html',
	styleUrls: ['./privacy.component.scss'],
})
export class PrivacyComponent implements OnInit {
	isLoading = true;
	privacyContent = '';
	isCurrentLanguageArabic = false;
	constructor(private dynamicPageService: DynamicPageService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.isCurrentLanguageArabic = this.currentUserService.getCurrentLanguage() === LANGUAGE.AR;
		this.loadPrivacyPolicyPageContent();
	}

	loadPrivacyPolicyPageContent(): void {
		this.dynamicPageService.getDynamicPage({ name: DYNAMIC_PAGES_CODES.PRIVACY_POLICY_PAGE }).subscribe(
			({ content }) => {
				this.isLoading = false;
				this.privacyContent = content;
			},
			() => {
				this.isLoading = false;
			},
		);
	}
}
