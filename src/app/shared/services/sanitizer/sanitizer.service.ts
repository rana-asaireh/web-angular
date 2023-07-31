import { Injectable, SecurityContext } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Injectable({
	providedIn: 'root',
})
export class SanitizerService {
	constructor(private sanitizer: DomSanitizer) {}

	sanitize(data: { text: string; withEscape?: boolean }): string {
		const sanitizerSearch = this.sanitizer.sanitize(SecurityContext.HTML, data.text);

		return data?.withEscape ? this.escapeHtml(sanitizerSearch || '') : sanitizerSearch || '';
	}

	escapeHtml(text: string): string {
		return text
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#039;');
	}
}
