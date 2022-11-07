export function scrollTo(): void {
	window.scroll({ top: 0, left: 0, behavior: 'smooth' });
}

export function scrollToFirstInvalidControl(): void {
	const firstInvalidControl = document.querySelector('input.ng-invalid');
	const dropdownInvalidControl = document.querySelector('ng-select.ng-invalid');

	if (firstInvalidControl) {
		inputTypeToScrollTo(firstInvalidControl);
	} else if (dropdownInvalidControl) {
		inputTypeToScrollTo(dropdownInvalidControl);
	}
}

export function inputTypeToScrollTo(input: Element): void {
	const yOffset = -85;
	const y = input.getBoundingClientRect().top + window.pageYOffset + yOffset;
	window.scrollTo({ top: y, behavior: 'smooth' });
}
