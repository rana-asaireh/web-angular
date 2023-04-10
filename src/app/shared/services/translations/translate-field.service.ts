import { Injectable } from '@angular/core';
import { CurrentUserService } from '../current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
	providedIn: 'root',
})
export class TranslateFieldService {
	constructor(private currentUserService: CurrentUserService, private translateService: TranslateService) {}
	translateField(item: { translations: { [key: string]: string } }, key: string = 'job_post'): string {
		const language = this.currentUserService.getCurrentLanguage().toUpperCase();
		return key ? item.translations?.[language]?.[key] || item?.[key] : item.translations?.[language] || item;
	}

	translateFormat(count: number, word: string, words: string): any {
		const language = this.currentUserService.getCurrentLanguage().toUpperCase();

		if (language === 'EN') {
			if (count === 1) {
				return this.translateService.instant(word);
			}
			return this.translateService.instant(words);
		}
		if (count <= 2 && count >= 0) {
			//0-2
			return this.translateService.instant(word);
		} else if (count > 2 && count < 11) {
			//3-10
			return this.translateService.instant(words);
		} else if (count > 11) {
			//11 -..
			return this.translateService.instant(word);
		}
		return this.translateService.instant(word);
	}

	format({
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
	}): any {
		if (!showCount) {
			return `${this.translateFormat(to, word, words)} `;
		}
		if (from) {
			return `${from} - ${to} ${this.translateFormat(to, word, words)} `;
		}
		return `${to} ${this.translateFormat(to, word, words)} `;
	}
}
