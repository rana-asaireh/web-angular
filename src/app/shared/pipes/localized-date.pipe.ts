import { DatePipe } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Pipe({
	name: 'localizedDate',
})
export class LocalizedDatePipe implements PipeTransform {
	constructor(private translateService: TranslateService) {}

	transform(value: any, pattern: string = 'mediumDate', timezone?: string): unknown {
		console.log('value', value);
		console.log('timezone', timezone);
		const datePipe: DatePipe = new DatePipe(this.translateService.currentLang);
		const formattedDate = datePipe.transform(value, pattern, timezone, this.translateService.currentLang);
		return this.translateService.currentLang === 'ar' ? formattedDate?.replace(',', '،') : formattedDate;
	}
}
