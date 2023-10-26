import { DatePipe } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { LANGUAGE } from '@shared/constants/website-settings';
import { isNotNullable } from '@shared/utilities/object';

@Pipe({
	name: 'localizedDate',
})
export class LocalizedDatePipe implements PipeTransform {
	constructor(private translateService: TranslateService) {}

	transform(value: any, pattern: string = 'mediumDate', timezone?: string, dateLanguage: string = ''): unknown {
		const datePipe: DatePipe = new DatePipe(dateLanguage ? dateLanguage : this.translateService.currentLang);
		let formattedDate = datePipe.transform(
			value,
			pattern,
			timezone,
			dateLanguage ? dateLanguage : this.translateService.currentLang,
		);
		if (formattedDate && this.translateService.currentLang === LANGUAGE.AR && !dateLanguage) {
			formattedDate = formattedDate?.replace(',', '،');
			formattedDate = formattedDate
				.split('')
				.map(item => {
					if (isNotNullable(item) && item !== ' ' && !Number.isNaN(Number(item))) {
						return Number(item).toLocaleString('ar-SA', { useGrouping: false });
					}
					return item;
				})
				.join('');
		}

		return formattedDate;
	}
}
