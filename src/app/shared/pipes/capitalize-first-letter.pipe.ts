import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'capitalizeFirstLetter',
})
export class CapitalizeFirstLetterPipe implements PipeTransform {
	transform(word: string): string {
		return word ? `${word[0].toUpperCase()}${word.substr(1).toLowerCase()}` : word;
	}
}
