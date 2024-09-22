import { Component, OnInit } from '@angular/core';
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
	isCurrentLanuageArabic = false;
	termsContent = '';
	constructor(private dynamicPageService: DynamicPageService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.isCurrentLanuageArabic = this.currentUserService.getCurrentLanguage() === LANGUAGE.AR;
		this.loadTermsPage();
	}

	loadTermsPage(): void {
		this.dynamicPageService.getDynamicPage({ name: 'terms-and-conditions' }).subscribe(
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
