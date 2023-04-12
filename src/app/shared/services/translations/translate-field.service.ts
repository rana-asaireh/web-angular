import { Injectable } from '@angular/core';
import { CurrentUserService } from '../current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';
import { LANGUAGE } from '@shared/constants/website-settings';

@Injectable({
	providedIn: 'root',
})
export class TranslateFieldService {
	constructor(private currentUserService: CurrentUserService, private translateService: TranslateService) {}
	translateField(item: { translations: { [key: string]: string } }, key: string = 'job_post'): string {
		const language = this.currentUserService.getCurrentLanguage().toUpperCase();
		return key ? item.translations?.[language]?.[key] || item?.[key] : item.translations?.[language] || item;
	}

	translateFormat(count: number, word: string, words: string): string {
		const language = this.currentUserService.getCurrentLanguage();

		if (language === LANGUAGE.AR) {
			if (count > 2 && count < 11) {
				return this.translateService.instant(words);
			}
			return this.translateService.instant(word);
		}
		if (count === 1) {
			return this.translateService.instant(word);
		}
		return this.translateService.instant(words);
	}

	singularOrPluralFormat({
		from,
		to,
		word,
		words,
		showCount = true,
	}: {
		from?: number;
		to: number;
		word: string;
		words: string;
		showCount?: boolean;
	}): string {
		if (!showCount) {
			return `${this.translateFormat(to, word, words)} `;
		}
		if (from) {
			return `${from} - ${to} ${this.translateFormat(to, word, words)} `;
		}
		return `${to} ${this.translateFormat(to, word, words)} `;
	}
}
