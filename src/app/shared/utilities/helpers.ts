import { isNotNullable } from './object';

export const convertFromStringToBoolean = (value?: string | null): boolean => {
	if (isNotNullable(value)) {
		return value === 'true';
	}
	return false;
};

export const trackById = (_: number, item: { _id: string }): string => {
	return item._id;
};

export const cloneTemplateDataObject = <T>(templateData: T): T => {
	return JSON.parse(JSON.stringify(templateData));
};
