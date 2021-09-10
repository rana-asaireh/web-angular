import { AgePipe } from '@shared/pipes/age.pipe';
import { Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Pipe({
	name: 'fieldParser',
})
export class FieldParserPipe implements PipeTransform {
	constructor(private agePipe: AgePipe, private translateService: TranslateService) {}
	// parse profile object to string value
	transform(value: any, ...args: any[]): string {
		const prefix = args[1] || '';
		switch (args[0]) {
			case 'age':
				return (Number(this.agePipe.transform(value)) || '') + '';
			case 'number':
			case 'money':
				return (Number(value) || '') + '';
			case 'languages':
				return this.parseLanguages(value);
			case 'boolean':
				if (prefix) {
                    // translate booleans to Yes/No instead of true/false
                    const translatedBoolean = this.translateService.instant(`${prefix}.${Boolean(value)}`);
                    if (this.isTranslated(`${prefix}.${Boolean(value)}`, translatedBoolean)){
                        return translatedBoolean
                    }
				}
				return Boolean(value) + '';
			case 'dropdown':
				return value?.job_seeker || value?.job_post || '';
			default:
				return value;
		}
	}

	// parse language object into a single line string
	parseLanguages(langs: []): string {
		let text = '';
		langs.forEach((lang: any, index: number) => {
			text += (index ? ', ' : '') + lang?.language?.job_seeker + ' (' + lang.level + ')';
		});
		return text;
	}

    // check if text is translated
    isTranslated(originalText: string, translatedText: string): boolean {
        return originalText !== translatedText;
    }
}
