import { Component, OnInit } from '@angular/core';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-kabi-gdp-program',
	templateUrl: './kabi-gdp-program.component.html',
	styleUrls: ['./kabi-gdp-program.component.scss'],
})
export class KabiGdpProgramComponent implements OnInit {
	currentLanguage = '';
	LANGUAGE = LANGUAGE;
	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage();
	}

	scrollToCareerPath(): void {
		const el = document.getElementById('career-path');
		if (el) {
			el.scrollIntoView({ behavior: 'smooth', block: 'start' });
		}
	}
}
