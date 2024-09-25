import { Component, OnInit } from '@angular/core';
import { DYNAMIC_PAGES_CODES } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DynamicPageService } from 'src/app/modules/public-pages/services/dynamic-page.service';

@Component({
	selector: 'hyr-terms-of-service',
	templateUrl: './terms-of-service.component.html',
	styleUrls: ['./terms-of-service.component.scss'],
})
export class TermsOfServiceComponent implements OnInit {
	isLoading = true;
	isCurrentLanguageArabic = false;
	termsContent = '';
	constructor(private dynamicPageService: DynamicPageService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.isCurrentLanguageArabic = this.currentUserService.getCurrentLanguage() === LANGUAGE.AR;
		this.loadTermsPage();
	}

	loadTermsPage(): void {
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
