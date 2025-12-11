import { inject } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { SafeHtmlPipe } from '@shared/pipes/safe-html.pipe';

export function print(params: { areaIdName: string }): void {
	const sanitizer = inject(DomSanitizer);
	const safeHtmlPipe = new SafeHtmlPipe(sanitizer);

	if (params.areaIdName) {
		const form = document.getElementById(params.areaIdName)?.cloneNode(true) as HTMLElement;
		if (form) {
			if (params.areaIdName === 'evaluation-form') {
				form.querySelectorAll('.evaluation-category').forEach(evaluationCategory => {
					if (evaluationCategory instanceof HTMLElement) {
						evaluationCategory.className = evaluationCategory.className
							.replace('pb-4', 'pb-3')
							.replace('mb-4', 'mb-3');
					}
				});
				form.querySelectorAll('textarea').forEach(textarea => {
					if (textarea.value) {
						const newDiv = document.createElement('pre');
						newDiv.innerHTML = safeHtmlPipe.transform(textarea.value);
						newDiv.style.height =
							parseInt(textarea.style.height.replace('px', ''), 10) <= 187 ? '187px' : '100%';
						newDiv.style.wordBreak = 'break-word';
						newDiv.style.overflow = 'hidden';
						newDiv.className = 'form-control';
						textarea.parentNode?.replaceChild(newDiv, textarea);
					}
				});
			}
			const oldBodyClass = document.body.className;
			document.body.className = 'bg-white';

			// Add hide-on-print to all direct body children
			const allBodyElements = document.querySelectorAll('body > *');
			allBodyElements.forEach(elem => (elem.className += ' hide-on-print'));

			// Create print div and append form
			const div = document.createElement('div');
			div.className = 'print-only';
			document.body.appendChild(div);
			div.appendChild(form);

			window.print();

			// Restore old element states
			document.body.className = oldBodyClass;
			div.remove();
			allBodyElements.forEach(elem => (elem.className = elem.className.replace('hide-on-print', '').trim()));
		}
	} else {
		window.print();
	}
}
