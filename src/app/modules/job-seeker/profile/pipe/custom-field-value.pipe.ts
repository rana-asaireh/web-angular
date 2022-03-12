import { Pipe, PipeTransform } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Pipe({
	name: 'customFieldValue',
})
export class CustomFieldValuePipe implements PipeTransform {
	constructor(private currentUserService: CurrentUserService) {}

	transform(value: any): string {
		if (value?._id) {
			const lang = this.currentUserService.getCurrentLanguage();
			return value.translations?.[lang.toUpperCase()].job_seeker;
		}
		return value;
	}
}
