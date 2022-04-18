import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'joinArray',
})
export class JoinArrayPipe implements PipeTransform {
	constructor() {}

	transform(data: any[]): string {
		if (data?.length) {
			return data.map(item => item.job_post).join(' | ');
		}
		return '';
	}
}
