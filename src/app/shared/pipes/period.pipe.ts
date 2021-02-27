import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'period',
})
export class PeriodPipe implements PipeTransform {
	transform(value: { start_date: Date; end_date: Date }, args: boolean): unknown {
		const endDate = args ? Date.now() : new Date(value.end_date).getTime();
		const timeDiff = Math.abs(endDate - new Date(value.start_date).getTime());
		return Math.floor(timeDiff / (1000 * 3600 * 24) / 365.25);
	}
}
