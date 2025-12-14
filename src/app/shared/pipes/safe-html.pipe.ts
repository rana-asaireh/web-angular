import { Pipe, PipeTransform } from '@angular/core';
import DOMPurify from 'dompurify';

@Pipe({ name: 'safeHtml' })
export class SafeHtmlPipe implements PipeTransform {
	constructor() {}

	transform(value: string, withSanitizer = true): string {
		if (!value) {
			return '';
		}

		if (!withSanitizer) {
			// trusted HTML (backend-controlled)
			return value;
		}

		return DOMPurify.sanitize(value, {
			WHOLE_DOCUMENT: true,
			ADD_ATTR: ['target'],
		});
	}
}
