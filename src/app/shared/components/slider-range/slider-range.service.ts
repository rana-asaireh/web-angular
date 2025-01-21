import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class SliderRangeService {
	sliderInputNumberValidator({
		$event,
		min,
		max,
		regex,
	}: {
		$event: KeyboardEvent;
		regex?: RegExp;
		min?: number;
		max?: number;
	}): void {
		const inputElement = $event.target as HTMLInputElement;
		const key = $event.key;

		// Allow basic navigation and editing keys: Backspace, Delete, Arrow keys, Tab
		const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'];
		if (allowedKeys.includes(key)) {
			return;
		}

		const currentValue = inputElement.value;

		const { selectionStart, selectionEnd } = inputElement;

		const newValue =
			currentValue.slice(0, selectionStart || 0) + key + currentValue.slice(selectionEnd || currentValue.length);
		// Prevent keypress if it exceeds min/max limits
		const numericValue = parseFloat(newValue);
		if (
			!regex?.test(newValue) ||
			(min !== undefined && numericValue < min) ||
			(max !== undefined && numericValue > max)
		) {
			$event.preventDefault();
		}
	}
}
