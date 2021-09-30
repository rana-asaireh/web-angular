import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LandingService } from '../services/landing.service';

@Component({
	selector: 'hyr-landing-page-wrapper',
	templateUrl: './landing-page-wrapper.component.html',
	styleUrls: ['./landing-page-wrapper.component.scss'],
})
export class LandingPageWrapperComponent implements OnInit {
	content = '';
	selectors = [];
	constructor(
		private landingService: LandingService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
	) {}

	lastScrollTop = window.pageYOffset || document.documentElement.scrollTop;

	ngOnInit(): void {
		this.translateService.getTranslation(this.currentUserService.getCurrentLanguage()).subscribe(() => {
			this.getActiveLanding();
		});
	}

	getActiveLanding(): void {
		this.landingService.getActiveLanding().subscribe((data: string) => {
			this.content = data;
		});
	}
}
