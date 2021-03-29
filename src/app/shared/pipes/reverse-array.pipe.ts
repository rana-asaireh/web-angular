import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'reverseArray',
})
export class ReverseArrayPipe implements PipeTransform {
	transform(arr: any[]): any[] {
		return arr.slice().reverse();
	}
}
