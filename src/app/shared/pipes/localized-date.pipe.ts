import { DatePipe } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Pipe({
	name: 'localizedDate',
})
export class LocalizedDatePipe implements PipeTransform {
	constructor(private translateService: TranslateService) {}

	transform(value: any, pattern: string = 'mediumDate', timezone?: string, dateLanguage: string = ''): unknown {
		const datePipe: DatePipe = new DatePipe(dateLanguage ? dateLanguage : this.translateService.currentLang);
		const formattedDate = datePipe.transform(
			value,
			pattern,
			timezone,
			dateLanguage ? dateLanguage : this.translateService.currentLang,
		);
		return this.translateService.currentLang === 'ar' && !dateLanguage
			? formattedDate?.replace(',', '،')
			: formattedDate;
	}
}
