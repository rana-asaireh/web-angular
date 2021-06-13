export function scrollTo(): void {
	window.scroll({ top: 0, left: 0, behavior: 'smooth' });
}

export function scrollToFirstInvalidControl(): void {
	const firstInvalidControl = document.querySelector('input.ng-invalid');

	if (firstInvalidControl) {
		const yOffset = -85;
		const y = firstInvalidControl.getBoundingClientRect().top + window.pageYOffset + yOffset;
		window.scrollTo({ top: y, behavior: 'smooth' });
	}
}
