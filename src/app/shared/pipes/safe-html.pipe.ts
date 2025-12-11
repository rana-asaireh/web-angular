import { DomSanitizer } from '@angular/platform-browser';
import { PipeTransform, Pipe, SecurityContext } from '@angular/core';

@Pipe({ name: 'safeHtml' })
export class SafeHtmlPipe implements PipeTransform {
	constructor(private sanitizer: DomSanitizer) {}

	// enable inline styles in html for innerHtml
	transform(value: any): any {
		return this.sanitizer.sanitize(SecurityContext.HTML, value) ?? '';
	}
}
