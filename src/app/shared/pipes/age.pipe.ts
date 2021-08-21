import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'age',
})
export class AgePipe implements PipeTransform {
	/**
	 * convert date of birth to age
	 * @param value string - date of birth
	 * @returns age
	 */
	transform(value: string): string {
		const timeDiff = Math.abs(Date.now() - new Date(value).getTime());
		return Math.floor(timeDiff / (1000 * 3600 * 24) / 365.25).toFixed(0);
	}
}
