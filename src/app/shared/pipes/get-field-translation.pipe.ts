import { Pipe, PipeTransform } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Pipe({
	name: 'getFieldTranslation',
})
export class getFieldTranslationPipe implements PipeTransform {
	constructor(private currentUserService: CurrentUserService) {}

	/**
	 * convert date of birth to age
	 * @param value string - date of birth
	 * @returns age
	 */
	transform(field: any, key = 'name'): string {
		const currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		return field?.translations?.[currentUserLanguage]?.[key] || field?.[key] || '';
	}
}
