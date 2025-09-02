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
export function handleBackspaceFocusNavigation({ elements, index }: { elements: ElementRef[]; index: number }): void {
	const currentInput = elements[index]?.nativeElement.querySelector('input');

	if (currentInput?.value === '' && index > 0) {
		const prevInput = elements[index - 1];
		prevInput?.nativeElement?.querySelector('input')?.focus();
	}
}

export function isEmpty({ value }: { value: any }): boolean {
	return (
		value === null ||
		value === undefined ||
		(typeof value === 'string' && value.trim() === '') ||
		(Array.isArray(value) && value.length === 0)
	);
}

export function isTwoArraysEqual({ firstValue, secondValue }: { firstValue: any[]; secondValue: any[] }): boolean {
	if (!Array.isArray(firstValue) || !Array.isArray(secondValue)) {
		return false;
	}
	if (firstValue.length !== secondValue.length) {
		return false;
	}
	return firstValue.every((val, i) => val === secondValue[i]);
}

export function isTwoValuesEqual({ firstValue, secondValue }: { firstValue: any; secondValue: any }): boolean {
	if (Array.isArray(firstValue) || Array.isArray(secondValue)) {
		return isTwoArraysEqual({ firstValue, secondValue });
	}
	return firstValue === secondValue;
}
