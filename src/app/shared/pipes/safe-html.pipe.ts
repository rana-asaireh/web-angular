import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import DOMPurify from 'dompurify';

@Pipe({ name: 'safeHtml' })
export class SafeHtmlPipe implements PipeTransform {
	constructor(private sanitizer?: DomSanitizer) {}

	transform(value: string, withSanitizer = true): any {
		if (!value) {
			return '';
		}

		if (!withSanitizer) {
			return value;
		}

		return this.sanitizer?.bypassSecurityTrustHtml(
			DOMPurify.sanitize(value, {
				WHOLE_DOCUMENT: true,
				ADD_ATTR: ['target', 'rel'],
			}),
		);
	}
}
