import { JOB_TITLE_LENGTH_THRESHOLD } from '@shared/constants/general';
import { isNotNullable } from './object';

export const convertFromStringToBoolean = (value?: string | null): boolean => {
	if (isNotNullable(value)) {
		return value === 'true';
	}
	return false;
};

export const canShowTooltip = function (value: string): boolean {
	const jobTitleLength = value.length;
	return jobTitleLength > JOB_TITLE_LENGTH_THRESHOLD;
};
