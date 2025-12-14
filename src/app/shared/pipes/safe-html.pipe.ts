import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import DOMPurify from 'dompurify';

@Pipe({ name: 'safeHtml' })
export class SafeHtmlPipe implements PipeTransform {
	constructor(private sanitizer?: DomSanitizer) {}

	transform(value: string, withSanitizer = true): string {
		if (!value) {
			return '';
		}
		let clean = value;

		if (withSanitizer) {
			clean = DOMPurify.sanitize(value, {
				WHOLE_DOCUMENT: true,
			});
		} else {
			clean = this.sanitizer?.bypassSecurityTrustHtml(value) as string;
		}

		return clean;
	}
}
