import { AgePipe } from '@shared/pipes/age.pipe';
import { Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PROFILE_FIELD_TYPES } from '@shared/constants/inputs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Item } from '@shared/models/dropdown-values.model';

@Pipe({
	name: 'fieldParser',
})
export class FieldParserPipe implements PipeTransform {
	constructor(
		private agePipe: AgePipe,
		private translateService: TranslateService,
		private currentUser: CurrentUserService,
	) {}
	// parse profile object to string value
	transform(value: any, ...args: any[]): string {
		const prefix = args[1] || '';
		switch (args[0]) {
			case PROFILE_FIELD_TYPES.AGE:
				return (Number(this.agePipe.transform(value)) || '') + '';
			case PROFILE_FIELD_TYPES.NUMBER:
			case PROFILE_FIELD_TYPES.MONEY:
				return (Number(value) || '') + '';
			case PROFILE_FIELD_TYPES.LANGUAGES:
				return this.parseLanguages(value);
			case PROFILE_FIELD_TYPES.BOOLEAN:
				if (prefix) {
					// translate booleans to Yes/No instead of true/false
					const translatedBoolean = this.translateService.instant(`${prefix}.${Boolean(value)}`);
					if (this.isTranslated(`${prefix}.${Boolean(value)}`, translatedBoolean)) {
						return translatedBoolean;
					}
				}
				return Boolean(value) + '';
			case PROFILE_FIELD_TYPES.DROPDOWN:
				if (args[1] === 'job_seeker.' + PROFILE_FIELD_TYPES.LANGUAGES) {
					return this.parseLanguages(value);
				}
				return value?.job_seeker || value?.job_post || value?.name || '';
			case PROFILE_FIELD_TYPES.MULTIPLE_DROPDOWN:
				const currentLanguage = this.currentUser.getCurrentLanguage().toUpperCase();
				return value
					.map((item: Item) => {
						return item.translations[currentLanguage].job_seeker;
					})
					.join(this.translateService.instant('others.comma_v2'));

			default:
				return value;
		}
	}

	// parse language object into a single line string
	parseLanguages(langs: []): string {
		let text = '';
		langs.forEach((lang: any, index: number) => {
			text +=
				(index ? ', ' : '') +
				(lang?.language?.translations?.[this.currentUser.getCurrentLanguage().toUpperCase()]?.job_seeker ||
					lang?.language?.job_seeker) +
				' (' +
				this.translateService.instant('job_seeker.' + lang.level) +
				')';
		});
		return text;
	}

	// check if text is translated
	isTranslated(originalText: string, translatedText: string): boolean {
		return originalText !== translatedText;
	}
}
