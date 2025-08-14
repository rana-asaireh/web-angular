import { Pipe, PipeTransform } from '@angular/core';
import { decodeHtmlEntities } from '@shared/utilities/string';

@Pipe({
	name: 'decodeHtmlEntities',
})
export class DecodeHtmlEntitiesPipe implements PipeTransform {
	transform(value?: string): string {
		return value ? decodeHtmlEntities({ str: value }) : '';
	}
}
