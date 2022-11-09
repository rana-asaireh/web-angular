export const stringToBoolean = (stringValue: string): boolean => {
	switch (stringValue?.toLowerCase()?.trim()) {
		case 'true':
		case 'yes':
		case '1':
			return true;

		case 'false':
		case 'no':
		case '0':
		case null:
		case undefined:
			return false;

		default:
			return JSON.parse(stringValue);
	}
};
