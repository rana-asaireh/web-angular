import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'joinArray',
})
export class JoinArrayPipe implements PipeTransform {
	constructor() {}

	transform(data: any[], key = 'job_post', seperator = ' | '): string {
		if (data?.length) {
			return data.map(item => item[key]).join(seperator);
		}
		return '';
	}
}
