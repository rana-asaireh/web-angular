export function scrollTo(): void {
	window.scroll({ top: 0, left: 0, behavior: 'smooth' });
}

export function scrollToFirstInvalidControl(): void {
	const firstInvalidControl = document.querySelector('input.ng-invalid');

	firstInvalidControl?.scrollIntoView();
}
