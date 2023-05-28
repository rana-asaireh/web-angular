import { Injectable } from '@angular/core';
import { NgbDatepickerI18n, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

const I18N_VALUES = {
	[LANGUAGE.EN]: {
		weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
		months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Agu', 'Sep', 'Oct', 'Nov', 'Dec'],
	},
	[LANGUAGE.AR]: {
		weekdays: ['اثنـ', 'ثلا', 'اربـ', 'خميـ', 'جمعـ', 'سبت', 'احد'],
		months: [
			'يناير',
			'فبراير',
			'مارس',
			'أبريل',
			'مايو',
			'يونيو',
			'يوليو',
			'أغسطس',
			'سبتمبر',
			'أكتوبر',
			'نوفمبر',
			'ديسمبر',
		],
	},
};

@Injectable()
export class CustomDatepickerI18nService extends NgbDatepickerI18n {
	constructor(private userService: CurrentUserService) {
		super();
	}

	getMonthShortName(month: number): string {
		console.log(I18N_VALUES[this.userService.getCurrentLanguage()].months?.[month - 1]);

		return I18N_VALUES[this.userService.getCurrentLanguage()].months?.[month - 1];
	}
	getMonthFullName(month: number): string {
		return this.getMonthShortName(month);
	}

	getDayAriaLabel(date: NgbDateStruct): string {
		return `${date.day}-${date.month}-${date.year}`;
	}

	getWeekdayLabel(weekday: number): string {
		console.log(I18N_VALUES?.[this.userService.getCurrentLanguage()].weekdays?.[weekday - 1]);
		return I18N_VALUES?.[this.userService.getCurrentLanguage()].weekdays?.[weekday - 1];
	}
}
