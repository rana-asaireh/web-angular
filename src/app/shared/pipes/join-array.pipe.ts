import { Pipe, PipeTransform } from '@angular/core';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Pipe({
	name: 'joinArray',
})
export class JoinArrayPipe implements PipeTransform {
	currentLang = LANGUAGE.EN;
	constructor(private currentUserService: CurrentUserService) {
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	transform(data: any[], key = 'job_post', seperator = ' | '): string {
		if (data?.length) {
			return data.map(item => item.translations?.[this.currentLang]?.[key] || item[key]).join(seperator);
		}
		return '';
	}
}
