import { NgbDate, NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';

/**
 * format date y-m-d
 */
export function yearMonthDay(dateObject: any): string {
	if (dateObject.year) {
		return `${dateObject.year}-${('0' + dateObject.month).slice(-2)}-${('0' + dateObject.day).slice(-2)}`;
	}
	return dateObject;
}

/**
 * format date hh:mm:ss
 */
export function hoursMinutesSeconds(timeObject: NgbTimeStruct, setSecondsZero = false): string {
	return `${timeObject.hour}:${timeObject.minute}:${setSecondsZero ? 0 : timeObject.second}`;
}

export function generateDateObject(dateObject: any): any {
	const date = new Date(dateObject);
	return {
		day: date.getUTCDate(),
		month: date.getUTCMonth() + 1,
		year: date.getUTCFullYear(),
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
