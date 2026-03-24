import { Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { getDifferenceInDays, getDifferenceInMS, getHours, getMinutes } from '@shared/utilities/dates';

@Pipe({
	name: 'remainingTime',
})
export class RemainingTimePipe implements PipeTransform {
	constructor(private translateService: TranslateService) {}

	//Will return the time in days, on hour and minutes, on hour or minutes
	transform(field: Date | string): string {
		const fieldDate = new Date(field);
		const now = new Date();
		const differenceInMSeconds = getDifferenceInMS(fieldDate, now);
		const dateInDays = getDifferenceInDays({ date1: fieldDate, date2: now });
		const dateInHours = getHours(differenceInMSeconds);
		const dateInMinutes = getMinutes(differenceInMSeconds);
		if (!(dateInDays || dateInHours || dateInMinutes)) {
			return '';
		}
		const translationKey = this.getTranslationKey({ days: dateInDays, hours: dateInHours, minutes: dateInMinutes });
		return this.translateService.instant(translationKey, {
			days: dateInDays,
			hrs: dateInHours,
			mins: dateInMinutes,
		});
	}

	getTranslationKey({ days = 0, hours = 0, minutes = 0 }: { days: number; hours: number; minutes: number }): string {
		if (days >= 1) {
			return 'job_seeker.days_ago';
		} else if (hours && minutes) {
			return 'job_seeker.hr_and_min_ago';
		} else if (hours) {
			return 'job_seeker.hr_ago';
		} else if (minutes) {
			return 'job_seeker.min_ago';
		}
		return '';
	}
}
