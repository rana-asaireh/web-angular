import { Pipe, PipeTransform } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Pipe({
	name: 'join',
})
export class JoinPipe implements PipeTransform {
	currentLanguage = 'EN';
	constructor(private currentUserService: CurrentUserService) {
		this.currentLanguage = this.currentUserService.getCurrentLanguage();
	}

	transform(data: any[], translate: boolean = false): string {
		if (data?.length) {
			return data
				.map(item => {
					if (translate) {
						return item?.translations?.[this.currentLanguage]?.job_post || item?.job_post || '';
					} else {
						return item.job_post;
					}
				})
				.join(', ');
		}
		return '';
	}
}
