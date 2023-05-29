import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-language-selector',
	templateUrl: './language-selector.component.html',
	styleUrls: ['./language-selector.component.scss'],
})
export class LanguageSelectorComponent implements OnInit {
	@Input() selectorType: 'dropdown' | 'button' = 'dropdown';
	@Input() showTwoButtons: 'true' | 'false' | boolean = 'true';
	isMenuActive = false;
	languages = LANGUAGE;

	constructor(public currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.showTwoButtons = this.showTwoButtons === 'true';
	}

	getNotSelectedLanguage(): string {
		// TODO: change this to support more than 2 languages
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			return LANGUAGE.EN;
		}
		return LANGUAGE.AR;
	}
}
