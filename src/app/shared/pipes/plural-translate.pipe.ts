import { Pipe, PipeTransform } from '@angular/core';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Pipe({
	name: 'pluralTranslate',
})
export class PluralTranslatePipe implements PipeTransform {
	constructor(private currentUserService: CurrentUserService) {}
	transform(key: string, num: number): string {
		if (this.currentUserService?.getCurrentLanguage()?.toLowerCase() === LANGUAGE.AR) {
			return `${key}.${
				num === 0 || isNaN(num) ? 'none' : num === 2 ? 'two' : num > 2 && num < 11 ? 'plural' : 'singular'
			}`;
		}

		return `${key}.${num === 0 || isNaN(num) ? 'none' : num === 1 ? 'singular' : 'plural'}`;
	}
}
