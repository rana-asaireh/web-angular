import { NgbDate, NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';
import { DATE_REGEX } from '@shared/constants/general';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import spacetime from 'spacetime';
import { NUMBER_TO_WORD_LOCALE_CODE } from '@shared/models/number-to-words.model';
import { TIME_DIGIT_FORMAT, TIMEZONE_UTC } from '@shared/constants/dates';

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
	const minutes = Number(timeObject.minute) < 10 ? `0${Number(timeObject.minute)}` : timeObject.minute;
	const seconds = Number(timeObject.second) < 10 ? `0${Number(timeObject.second)}` : timeObject.second;
	const hours = Number(timeObject.hour) < 10 ? `0${Number(timeObject.hour)}` : timeObject.hour;
	return `${hours}:${minutes}:${seconds}`;
}
/**
 * format date hh:mm
 * @param date date string or object
 * @returns formatted time string
 */
export function formatTimeShort({ date }: { date?: string | Date }): string {
	if (!date) {
		return '';
	}
	return new Date(date).toLocaleTimeString(NUMBER_TO_WORD_LOCALE_CODE.EN, {
		hour: TIME_DIGIT_FORMAT.TWO_DIGIT,
		minute: TIME_DIGIT_FORMAT.TWO_DIGIT,
		timeZone: TIMEZONE_UTC,
	});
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
	const _MS_PER_DAY = 1000 * 60 * 60 * 24; // eslint-disable-line  @typescript-eslint/naming-convention
	// discard the time and time-zone information.
	const utc1 = Date.UTC(date1.getFullYear(), date1.getMonth(), date1.getDate());
	const utc2 = Date.UTC(date2.getFullYear(), date2.getMonth(), date2.getDate());
	return Math.floor(Math.abs(utc2 - utc1) / _MS_PER_DAY);
}

export function getDifferenceInMS(date1: Date, date2: Date): number {
	const utc1 = Date.UTC(
		date1.getUTCFullYear(),
		date1.getUTCMonth(),
		date1.getUTCDate(),
		date1.getUTCHours(),
		date1.getUTCMinutes(),
	);
	const utc2 = Date.UTC(
		date2.getUTCFullYear(),
		date2.getUTCMonth(),
		date2.getUTCDate(),
		date2.getUTCHours(),
		date2.getUTCMinutes(),
	);

	return Math.abs(utc2 - utc1);
}

export function dateToTimeZoneUTC(utcDate: number, timeZone: string): Date {
	const difference = (spacetime.now(timeZone).offset() / 60) * 3600 * 1000;
	utcDate -= difference;
	return new Date(utcDate);
}

export function UTCToTimezone(
	utcDate: string,
	timeZone: string,
	localizedDatePipe: LocalizedDatePipe,
	addTimezone: boolean = false,
): string {
	// Mon 15 Feb 2022, 05:15 AM
	const interviewTimeZoneOffset = spacetime.now().offset() / 60;
	const timeZoneOffset = interviewTimeZoneOffset >= 0 ? `+${interviewTimeZoneOffset}` : `${interviewTimeZoneOffset}`;
	return (
		(localizedDatePipe.transform(utcDate, 'EEE d MMM, y  h:mm a', 'GMT' + timeZoneOffset) as string) +
		(addTimezone ? ` ${timeZone}` : '')
	);
}

export function getDays(ms: number, daysInHour: boolean): number {
	if (daysInHour) {
		return Math.floor(ms / (1000 * 60 * 60));
	}
	return Math.floor(ms / (1000 * 60 * 60 * 24));
}
export function getHours(ms: number): number {
	return Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
}
export function getMinutes(ms: number): number {
	return Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
}
export function getSeconds(ms: number): number {
	return Math.floor((ms / 1000) % 60);
}

export function convertTo12HFormat(hour: number): number {
	return hour > 12 ? hour - 12 : hour;
}

export function transformDate(data: string, format: string, localizedDatePipe: LocalizedDatePipe) {
	const dateRegex: RegExp = DATE_REGEX;
	const isValidDate = dateRegex.test(data);
	return isValidDate ? localizedDatePipe.transform(yearMonthDay(data), format) : data;
}

export function getDateString(date: NgbDate): string {
	return `a${date.day}a${date.month}a${date.year}a`;
}

// To add or subtract days from the date
export function adjustDateByDays({ date = new Date(), days }: { date?: Date; days: number }): Date {
	date.setDate(date.getDate() + days);
	return date;
}

/**
 * Converts time string (HH:MM:SS) to a JS Date object
 *
 * @param time {string} String time (e.g: 10:00:00)
 * @returns Date obj based on the passed time (e.g: 2024-10-15 10:00:00)
 */
export const timeToDate = (time: string): Date => {
	const currentDate = new Date();
	const timeParts = time.split(':');
	currentDate.setHours(+timeParts[0], +timeParts[1], +timeParts[2]);
	return currentDate;
};

/**
 * Converts an array of day numbers into an array of date objects
 * containing the day, current month, and current year.
 *
 * @param params - The input object containing an array of day numbers.
 * @param  params.days - An array of day numbers to be converted.
 * @returns  An array of objects, each representing a date.
 */
export const mapDaysToCurrentMonthDates = ({
	days,
}: {
	days: number[];
}): { day: number; month: number; year: number }[] => {
	const currentDate = new Date();
	const currentMonth = currentDate.getMonth() + 1;
	const currentYear = currentDate.getFullYear();

	return days.map(day => ({
		day,
		month: currentMonth,
		year: currentYear,
	}));
};

/**
 * Returns tomorrow's date as an `NgbDate` object.
 * Useful for setting the `minDate` in ng-bootstrap datepickers.
 *
 * returns {NgbDate} Tomorrow's date (e.g., NgbDate { year: 2025, month: 6, day: 24 })
 */
export const getTomorrowDate = (): NgbDate => {
	const tomorrow = new Date(Date.now() + 864e5);
	return new NgbDate(tomorrow.getFullYear(), tomorrow.getMonth() + 1, tomorrow.getDate());
};
