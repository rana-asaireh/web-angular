import { ElementRef } from '@angular/core';
import { isNotNullable } from './object';

export const convertFromStringToBoolean = (value?: string | null): boolean => {
	if (isNotNullable(value)) {
		return value === 'true';
	}
	return false;
};

export const trackById = (_: number, item: { _id: string }): string => {
	return item._id;
};

export const cloneTemplateDataObject = <T>(templateData: T): T => {
	return JSON.parse(JSON.stringify(templateData));
};

/**
 * Moves focus to the previous input element in a list if the current input is empty.
 * Useful for MFA or OTP forms where each digit is a separate input.
 *
 * @param elements - QueryList of input container elements (e.g., ViewChildren)
 */
export function handleBackspaceFocusNavigation(elements: ElementRef[]): void {
	const activeIndex = elements.findIndex(el => el.nativeElement.contains(document.activeElement));
	const currentInput = elements[activeIndex]?.nativeElement.querySelector('input');

	if (currentInput && currentInput.value === '' && activeIndex > 0) {
		const prevInput = elements[activeIndex - 1];
		prevInput?.nativeElement?.querySelector('input')?.focus();
	}
}
