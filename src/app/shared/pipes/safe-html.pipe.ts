import { DomSanitizer } from '@angular/platform-browser';
import { PipeTransform, Pipe } from '@angular/core';

@Pipe({ name: 'safeHtml' })
export class SafeHtmlPipe implements PipeTransform {
	constructor(private sanitized: DomSanitizer) {}

	// enable inline styles in html for innerHtml
	transform(value: any): any {
		return this.sanitized.bypassSecurityTrustHtml(value);
	}
}
