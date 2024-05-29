import { Component, OnDestroy, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-kabi-gdp-program',
	templateUrl: './kabi-gdp-program.component.html',
	styleUrls: ['./kabi-gdp-program.component.scss'],
})
export class KabiGdpProgramComponent implements OnInit, OnDestroy {
	currentLanguage = '';
	LANGUAGE = LANGUAGE;
	constructor(private translateService: TranslateService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage();
	}

	changeTranslationToArabic(): void {
		this.translateService.use(LANGUAGE.AR);
		this.translateService.reloadLang(LANGUAGE.AR).subscribe(res => {
			this.translateService.setTranslation(LANGUAGE.AR, res);
		});
	}

	ngOnDestroy(): void {
		this.translateService.use(this.currentLanguage);
	}
}
