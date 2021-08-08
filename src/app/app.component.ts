import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { WEBSITE_TITLES } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
@Component({
	selector: 'hyr-root',
	templateUrl: './app.component.html',
	styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
	constructor(public currentUserService: CurrentUserService, private titleService: Title) {}
	ngOnInit(): void {
		this.currentUserService.switchLanguage(this.currentUserService.getCurrentLanguage());
		// TODO: load titles and favicons from BE
		if (location.hostname.includes('samsung')) {
			this.titleService.setTitle(WEBSITE_TITLES.SAMSUNG);
		} else if (location.hostname.includes('coolinc')) {
			this.titleService.setTitle(WEBSITE_TITLES.COOLINC);
		}
		// (document.querySelector('#appIcon') as HTMLLinkElement).href = ''; favicon
	}
}
