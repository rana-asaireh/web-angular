import { isNotNullable } from './object';

export const convertFromStringToBoolean = (value?: string | null): boolean => {
	if (isNotNullable(value)) {
		return value === 'true';
	}
	return false;
};

export const trackById = <T extends { _id: string }>(_: number, item: T): string => {
	return item._id;
};
