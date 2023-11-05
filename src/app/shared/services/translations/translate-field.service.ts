import { Injectable } from '@angular/core';
import { CurrentUserService } from '../current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class TranslateFieldService {
	constructor(private currentUserService: CurrentUserService) {}
	translateField(item: { translations: { [key: string]: string } }, key: string = 'job_post'): string {
		const language = this.currentUserService.getCurrentLanguage().toUpperCase();
		return key ? item.translations?.[language]?.[key] || item?.[key] : item.translations?.[language] || item;
	}
}
