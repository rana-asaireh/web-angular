/**
 * format date y-m-d
 */
export function YearMonthDay(dateObject: any): string {
	if (dateObject.year) {
		return `${dateObject.year}-${('0' + dateObject.month).slice(-2)}-${('0' + dateObject.day).slice(-2)}`;
	}
	return dateObject;
}

export function generateDateObject(dateObject: any = ''): any {
	const date = new Date(dateObject);
	return {
		day: date.getUTCDate(),
		month: date.getUTCMonth() + 1,
		year: date.getUTCFullYear(),
	};
}
