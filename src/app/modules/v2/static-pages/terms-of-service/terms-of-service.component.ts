import { Component, OnInit } from '@angular/core';
import { DYNAMIC_PAGES_CODES } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DynamicPageService } from '../services/dynamic-page.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-terms-of-service',
	templateUrl: './terms-of-service.component.html',
	styleUrls: ['./terms-of-service.component.scss'],
})
export class TermsOfServiceComponent implements OnInit {
	isLoading = true;
	currentUserLanguage = '';
	isCurrentLanguageArabic = false;
	termsContent = '';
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
			this.loadTermsPageContent();
		});
	}

	loadTermsPageContent(): void {
		this.dynamicPageService.getDynamicPage({ name: DYNAMIC_PAGES_CODES.TERMS_AND_CONDITIONS_PAGE }).subscribe(
			({ content }) => {
				this.isLoading = false;
				this.termsContent = content;
			},
			() => {
				this.isLoading = false;
			},
		);
	}
}
