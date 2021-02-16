/**
 * format date y-m-d
 */
export function YearMonthDay(dateObject: any): string {
	if (dateObject.year) {
		return `${dateObject.year}-${dateObject.month}-${dateObject.day}`;
	}

	return dateObject;
}
