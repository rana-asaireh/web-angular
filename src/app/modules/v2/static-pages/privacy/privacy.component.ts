import { Component, OnInit } from '@angular/core';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DynamicPageService } from 'src/app/modules/public-pages/services/dynamic-page.service';

@Component({
	selector: 'hyr-privacy',
	templateUrl: './privacy.component.html',
	styleUrls: ['./privacy.component.scss'],
})
export class PrivacyComponent implements OnInit {
	isLoading = true;
	privacyContent = '';
	isCurrentLanuageArabic = false;
	constructor(private dynamicPageService: DynamicPageService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.isCurrentLanuageArabic = this.currentUserService.getCurrentLanguage() === LANGUAGE.AR;
		this.loadTermsPage();
	}

	loadTermsPage(): void {
		this.dynamicPageService.getDynamicPage({ name: 'privacy-policy' }).subscribe(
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
