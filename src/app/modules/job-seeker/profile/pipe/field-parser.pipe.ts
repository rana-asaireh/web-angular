import { AgePipe } from './../../../../shared/pipes/age.pipe';
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'fieldParser',
})
export class FieldParserPipe implements PipeTransform {
	constructor(private agePipe: AgePipe) {}
	transform(value: any, ...args: any[]): unknown {
		switch (args[0]) {
			case 'age':
				return this.agePipe.transform(value);
			case 'languages':
				return this.parseLanguages(value);
			case 'dropdown':
				return value.job_seeker || value.job_post;
			default:
				return value;
		}
	}
	parseLanguages(langs: []): string {
		let text = '';
		langs.forEach((lang: any, index: number) => {
			text += (index ? ', ' : '') + lang.language.job_seeker;
		});
		return text;
	}
}
