import { Pipe, PipeTransform } from '@angular/core';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FullNamePipe } from './full-name.pipe';

@Pipe({
	name: 'joinArray',
})
export class JoinArrayPipe implements PipeTransform {
	currentLang = LANGUAGE.EN;

	constructor(private currentUserService: CurrentUserService, private fullNamePipe: FullNamePipe) {
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	transform(data: any[], key = 'job_post', seperator = ' | '): string {
		const isFullNameKey = key === 'full_name';
		if (data?.length) {
			return data
				.map(
					item =>
						item.translations?.[this.currentLang]?.[key] ||
						(isFullNameKey ? this.fullNamePipe.transform(item) : item[key]),
				)
				.join(seperator);
		}
		return '';
	}
}
