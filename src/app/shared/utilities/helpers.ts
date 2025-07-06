import { ElementRef } from '@angular/core';
import { isNotNullable } from './object';
import { HTML_TAGS_REGEX } from '@shared/constants/general';

export const convertFromStringToBoolean = (value?: string | null): boolean => {
	if (isNotNullable(value)) {
		return value === 'true';
	}
	return false;
};

export const removeHtmlTags = ({ data }: { data: string }): string => {
	return data?.replace(HTML_TAGS_REGEX, '');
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
export function handleBackspaceFocusNavigation({ elements, index }: { elements: ElementRef[]; index: number }): void {
	const currentInput = elements[index]?.nativeElement.querySelector('input');

	if (currentInput?.value === '' && index > 0) {
		const prevInput = elements[index - 1];
		prevInput?.nativeElement?.querySelector('input')?.focus();
	}
}
