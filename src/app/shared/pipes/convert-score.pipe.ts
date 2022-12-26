import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'convertScore',
})
export class ConvertScorePipe implements PipeTransform {
	transform(value: number = 0, fullScore = 100, currentScore = 100): number {
		return (value * fullScore) / currentScore;
	}
}
