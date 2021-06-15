import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'trailingZeros',
})
export class TrailingZerosPipe implements PipeTransform {
	transform(value: number | string | undefined, args: any): string {
		value = `${value}`.padStart(args, '0');
		return value;
	}
}
