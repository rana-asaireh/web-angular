import { INVALID_FEEDBACK } from '@shared/constants/inputs';

export function scrollTo(): void {
	window.scroll({ top: 0, left: 0, behavior: 'smooth' });
}

export function scrollToFirstInvalidControl(): void {
	const firstInvalidControl = document.querySelector('input.ng-invalid');
	const firstInvalidDropdownControl = document.querySelector('ng-select.ng-invalid');

	if (firstInvalidControl) {
		scrollToInvalidInput(firstInvalidControl);
	} else if (firstInvalidDropdownControl) {
		scrollToInvalidInput(firstInvalidDropdownControl);
	}
}

export function scrollToInvalidInput(input: Element): void {
	const yOffset = -85;
	const y = input.getBoundingClientRect().top + window.pageYOffset + yOffset;
	window.scrollTo({ top: y, behavior: 'smooth' });
}

export function scrollToRequiredField(): void {
	setTimeout(() => {
		const requiredField = document.querySelector(`.${INVALID_FEEDBACK}`);
		if (requiredField) {
			requiredField.scrollIntoView({ block: 'center', behavior: 'smooth' });
		}
	});
}
