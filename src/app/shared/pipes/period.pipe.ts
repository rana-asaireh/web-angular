import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'period',
})
export class PeriodPipe implements PipeTransform {
	transform(value: { start_date: Date; end_date: Date }, args: boolean): any[] {
		if (value.start_date && value.end_date) {
			const endDate = args ? Date.now() : new Date(value.end_date).getTime();
			const timeDiff = Math.abs(endDate - new Date(value.start_date).getTime());
			const years = Math.floor(timeDiff / (1000 * 3600 * 24 * 365.25));
			const months = Math.ceil((timeDiff - years * (1000 * 3600 * 24 * 365.25)) / (1000 * 3600 * 24 * 31));
			const yearsText = years ? `job_seeker.years` : '';
			const monthsText = months ? `job_seeker.months` : '';
			return [years ? years : '', yearsText, months, monthsText];
		}
		return [];
	}
}
