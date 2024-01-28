import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ALL_LANGUAGES_NAMES_TYPES, LANGUAGE, LANGUAGE_TEXT_TYPE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-language-selector',
	templateUrl: './language-selector.component.html',
	styleUrls: ['./language-selector.component.scss'],
})
export class LanguageSelectorComponent implements OnInit {
	// To use it on landing page editor instead of capital case use hyphens.For example: selector-type instead of selectorType
	@Input() selectorType: 'dropdown' | 'button' | 'list' = 'dropdown';
	@Input() showTwoButtons: 'true' | 'false' | boolean = 'true';
	@Input() showFullText: 'true' | 'false' | boolean = 'false';
	@Input() withPaddingLeft = true;
	isMenuActive = false;
	languages = LANGUAGE;
	allLanguagesNamesTypes = ALL_LANGUAGES_NAMES_TYPES;
	listValue?: string;
	document = document;
	constructor(public currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.listValue = this.currentUserService.getCurrentLanguage();
		this.showTwoButtons = this.showTwoButtons === 'true';
		this.showFullText = this.showFullText === 'true';
	}

	getNotSelectedLanguage(): string {
		// TODO: change this to support more than 2 languages
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			return LANGUAGE.EN;
		}
		return LANGUAGE.AR;
	}

	matchTextType(): string {
		return this.showFullText ? LANGUAGE_TEXT_TYPE.FULL_TEXT : LANGUAGE_TEXT_TYPE.ABBREVIATION;
	}

	selectChanged(value: string): void {
		this.currentUserService.switchLanguage(value);
	}
}
