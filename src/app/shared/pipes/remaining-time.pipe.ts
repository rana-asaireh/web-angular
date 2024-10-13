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
		const dateInDays = getDifferenceInDays(fieldDate, now);
		const dateInHours = getHours(differenceInMSeconds);
		const dateInMinutes = getMinutes(differenceInMSeconds);
		if (!(dateInDays || dateInHours || dateInMinutes)) {
			return '';
		}
		return this.translateService.instant(
			`job_seeker.${
				dateInDays >= 1
					? 'days_ago'
					: dateInHours && dateInMinutes
					? 'hr_and_min_ago'
					: dateInHours
					? 'hr_ago'
					: dateInMinutes
					? 'min_ago'
					: ''
			}`,
			{
				days: dateInDays,
				hrs: dateInHours,
				mins: dateInMinutes,
			},
		);
	}
}
