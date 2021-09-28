import { DatePipe } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Pipe({
	name: 'localizedDate',
})
export class LocalizedDatePipe implements PipeTransform {
	constructor(private translateService: TranslateService) {}

	transform(value: any, pattern: string = 'mediumDate', timezone?: string, locale = 'en'): unknown {
		const datePipe: DatePipe = new DatePipe(locale);
		const formattedDate = datePipe.transform(value, pattern, timezone, locale);
		return this.translateService.currentLang === 'ar' ? formattedDate?.replace(',', '،') : formattedDate;
	}
}
