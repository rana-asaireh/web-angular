import { NgbDate, NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';

/**
 * format date y-m-d
 */
export function yearMonthDay(dateObject: any): string {
	if (dateObject?.year) {
		return `${dateObject.year}-${('0' + dateObject.month).slice(-2)}-${('0' + dateObject.day).slice(-2)}`;
	}
	return dateObject;
}

/**
 * format date hh:mm:ss
 */
export function hoursMinutesSeconds(timeObject: NgbTimeStruct): string {
	return `${timeObject.hour}:${timeObject.minute}:${timeObject.second}`;
}

export function generateDateObject(dateObject: any, local = false): any {
	const date = new Date(dateObject);
	return {
		day: local ? date.getDate() : date.getUTCDate(),
		month: local ? date.getMonth() + 1 : date.getUTCMonth() + 1,
		year: local ? date.getFullYear() : date.getUTCFullYear(),
	};
}

export function generateTimeObject(dateObject: any): any {
	const date = new Date(dateObject);
	return {
		hour: date.getUTCHours(),
		minute: date.getUTCMinutes(),
		second: date.getUTCSeconds(),
	};
}

export function fromNgbDateToDate(ngbDate: NgbDate): Date {
	return new Date(ngbDate.year, ngbDate.month - 1, ngbDate.day);
}

export function getDifferenceInDays(date1: Date, date2: Date): number {
	const _MS_PER_DAY = 1000 * 60 * 60 * 24;
	// discard the time and time-zone information.
	const utc1 = Date.UTC(date1.getFullYear(), date1.getMonth(), date1.getDate());
	const utc2 = Date.UTC(date2.getFullYear(), date2.getMonth(), date2.getDate());
	return Math.floor(Math.abs(utc2 - utc1) / _MS_PER_DAY);
}

// format date into "Thursday, Dec 20, 2012" format based on language
export function getFullDate(
	params: { date: Date; locale?: string; options?: { weekday: string; year: string; month: string; day: string } } = {
		date: new Date(),
		locale: undefined, // ar-EG for arabic,
	},
): string {
	return params.date.toLocaleDateString(
		params.locale,
		params.options ? params.options : { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' },
	);
}
