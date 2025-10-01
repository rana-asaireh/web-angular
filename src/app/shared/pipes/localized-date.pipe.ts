import { DatePipe } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { LANGUAGE } from '@shared/constants/website-settings';

@Pipe({
	name: 'localizedDate',
})
export class LocalizedDatePipe implements PipeTransform {
	constructor(private translateService: TranslateService) {}

	transform(
		value: string | Date | number | null | undefined,
		pattern: string = 'mediumDate',
		timezone?: string,
		dateLanguage: string = '',
	): string | null {
		const datePipe: DatePipe = new DatePipe(dateLanguage ? dateLanguage : this.translateService.currentLang);
		let formattedDate = datePipe.transform(
			value,
			pattern,
			timezone,
			dateLanguage ? dateLanguage : this.translateService.currentLang,
		);
		if (formattedDate && this.translateService.currentLang === LANGUAGE.AR && !dateLanguage) {
			formattedDate = formattedDate?.replace(',', '،');
		}
		return formattedDate;
	}
}
