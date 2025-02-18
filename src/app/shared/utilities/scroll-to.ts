export function scrollTo(): void {
	window.scroll({ top: 0, left: 0, behavior: 'smooth' });
}

// Added setTimeout execution to ensure dynamic content view is fully rendered before scrolling
export function scrollToFirstInvalidControl(): void {
	setTimeout(() => {
		const invalidElements = document.querySelectorAll('.invalid-feedback');
		invalidElements?.[0]?.scrollIntoView({ block: 'center', behavior: 'smooth' });
	});
}

export function scrollToInvalidInput(input: Element): void {
	const yOffset = -85;
	const y = input.getBoundingClientRect().top + window.pageYOffset + yOffset;
	window.scrollTo({ top: y, behavior: 'smooth' });
}
