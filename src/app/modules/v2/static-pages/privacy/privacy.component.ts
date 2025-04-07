import { Component, OnInit } from '@angular/core';
import { DYNAMIC_PAGES_CODES } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DynamicPageService } from '../services/dynamic-page.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-privacy',
	templateUrl: './privacy.component.html',
	styleUrls: ['./privacy.component.scss'],
})
export class PrivacyComponent implements OnInit {
	isLoading = true;
	privacyContent = '';
	isCurrentLanguageArabic = false;
	currentUserLanguage = '';

	constructor(
		private dynamicPageService: DynamicPageService,
		private currentUserService: CurrentUserService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage();
		this.isCurrentLanguageArabic = this.currentUserLanguage === LANGUAGE.AR;
		this.getTranslations();
	}

	getTranslations(): void {
		this.translateService.getTranslation(this.currentUserLanguage).subscribe(() => {
			this.loadPrivacyPolicyPageContent();
		});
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
