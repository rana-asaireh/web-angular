import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import DOMPurify from 'dompurify';

@Pipe({ name: 'safeHtml' })
export class SafeHtmlPipe implements PipeTransform {
	constructor(private sanitizer?: DomSanitizer) {}

	transform(value: string): any {
		if (!value) {
			return '';
		}

		return this.sanitizer?.bypassSecurityTrustHtml(
			DOMPurify.sanitize(value, {
				USE_PROFILES: { html: true },
				ADD_ATTR: ['target', 'rel'],
			}),
		);
	}
}
