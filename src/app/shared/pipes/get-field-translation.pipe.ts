import { Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Pipe({
	name: 'getFieldTranslation',
})
export class getFieldTranslationPipe implements PipeTransform {
	currentUserLanguage = '';

	constructor(private currentUserService: CurrentUserService, private translateService: TranslateService) {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	transform(field: any, key = 'name'): string {
		return (
			field?.translations?.[this.currentUserLanguage]?.[key] ||
			(field?.[key] ? this.translateService.instant(field?.[key]) : '')
		);
	}
}
