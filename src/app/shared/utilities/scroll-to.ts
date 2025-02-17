export function scrollTo(): void {
	window.scroll({ top: 0, left: 0, behavior: 'smooth' });
}

// Add setTimeout to ensure the page updates before scrolling to the first invalid form  in modal
export function scrollToFirstInvalidControl(): void {
	setTimeout(() => {
		const invalidElements = Array.from(
			document.querySelectorAll(
				'input.ng-invalid, textarea.ng-invalid, select.ng-invalid, ng-select.ng-invalid, mat-select.ng-invalid',
			),
		);
		invalidElements?.[0]?.scrollIntoView({ block: 'center', behavior: 'smooth' });
	});
}

export function scrollToInvalidInput(input: Element): void {
	const yOffset = -85;
	const y = input.getBoundingClientRect().top + window.pageYOffset + yOffset;
	window.scrollTo({ top: y, behavior: 'smooth' });
}
