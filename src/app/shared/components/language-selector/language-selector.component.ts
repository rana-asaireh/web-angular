import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ALL_LANGUAGES_NAMES_TYPES, LANGUAGE, LANGUAGE_TEXT_TYPE } from '@shared/constants/website-settings';
import { DictionaryLanguagesService } from '../../../modules/technical-settings/system-languages/dictionary-languages.service';
import { SystemLanguages } from '@shared/models/system-languages.model';
import { BrowsingService } from '@shared/services/browsing.service';
import { GOOGLE_TAGS_EVENTS } from '@shared/constants/google-tags-manager';

@Component({
	selector: 'hyr-language-selector',
	templateUrl: './language-selector.component.html',
	styleUrls: ['./language-selector.component.scss'],
})
export class LanguageSelectorComponent implements OnInit, OnChanges {
	// To use it on landing page editor instead of capital case use hyphens.For example: selector-type instead of selectorType
	@Input() selectorType: 'dropdown' | 'button' | 'list' = 'dropdown';
	@Input() showTwoButtons: 'true' | 'false' | boolean = 'true';
	@Input() showFullText: 'true' | 'false' | boolean = 'false';
	@Input() canChangeLanguageSelectorType = false;
	@Input() isOnLandingPage = true;
	languages = LANGUAGE;
	allLanguagesNamesTypes = ALL_LANGUAGES_NAMES_TYPES;
	systemLanguages?: SystemLanguages;
	currentLang?: string;
	document = document;

	constructor(
		public currentUserService: CurrentUserService,
		private dictionaryLanguagesService: DictionaryLanguagesService,
		public browsingService: BrowsingService,
	) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.canChangeLanguageSelectorType && this.canChangeLanguageSelectorType) {
			this.loadSystemLanguages();
		}
	}
	ngOnInit(): void {
		this.currentLang = this.currentUserService.getCurrentLanguage();
		this.showTwoButtons = this.showTwoButtons === 'true';
		this.showFullText = this.showFullText === 'true';
		this.loadSystemLanguages();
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

	loadSystemLanguages(): void {
		this.dictionaryLanguagesService.languageObservable$.subscribe((languages: SystemLanguages) => {
			this.systemLanguages = {
				...languages,
				docs: languages?.docs?.filter(language => {
					return this.currentLang !== language.abbreviation.toLowerCase();
				}),
			};
			if (languages.docs?.length <= 2) {
				this.selectorType = 'button';
				this.showTwoButtons = false;
			}
		});
	}

	switchLanguage(): void {
		const language = this.getNotSelectedLanguage();
		this.currentUserService.pushDataLayer({ event: GOOGLE_TAGS_EVENTS.SWITCH_LANGUAGE, language });
		this.currentUserService.switchLanguage(language);
	}
}
