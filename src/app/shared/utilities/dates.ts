/**
 * format date y-m-d
 */
export function YearMonthDay(dateObject: any): string {
	if (dateObject.year) {
		return `${dateObject.year}-${dateObject.month}-${dateObject.day}`;
	}

	return dateObject;
}

export function generateDateObject(dateObject: any): any {
	const date = new Date(dateObject);
	return {
		day: date.getUTCDay(),
		month: date.getUTCMonth() + 1,
		year: date.getUTCFullYear(),
	};
}
