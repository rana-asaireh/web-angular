import { Pipe, PipeTransform } from '@angular/core';
import { JOB_TITLE_LENGTH_THRESHOLD } from '@shared/constants/general';

@Pipe({
	name: 'viewToolTip',
})
export class viewToolTipPipe implements PipeTransform {
	/**
	 * Check if the length of the input string exceeds the defined threshold
	 * @param value string - input string to be checked
	 * @returns boolean - true if length exceeds the threshold, otherwise false
	 */
	transform(value: string, thresholdLength: number = JOB_TITLE_LENGTH_THRESHOLD): string {
		return value && value.length > thresholdLength ? value : '';
	}
}
