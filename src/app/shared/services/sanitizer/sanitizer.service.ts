import { Injectable, SecurityContext } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Injectable({
	providedIn: 'root',
})
export class SanitizerService {
	constructor(private sanitizer: DomSanitizer) {}

	sanitize(params: { text: string; withEscape?: boolean }): string {
		const sanitizerSearch = this.sanitizer.sanitize(SecurityContext.HTML, params.text);

		return params?.withEscape ? this.escapeHtml(sanitizerSearch || '') : sanitizerSearch || '';
	}

	escapeHtml(text: string): string {
		return text
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#039;');
	}

	unEscapeHtml(text: string): string {
		return text
			.replace('&amp;', '&')
			.replace('&lt;', '<')
			.replace('&gt;', '>')
			.replace('&quot;', '"')
			.replace('&#039;', "'");
	}

	isHTML(str: string): boolean {
		const doc = new DOMParser().parseFromString(str, 'text/html');
		return Array.from(doc.body.childNodes).some(node => node.nodeType === 1);
	}
}
