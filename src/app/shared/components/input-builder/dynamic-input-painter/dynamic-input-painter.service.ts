import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Injectable({
	providedIn: 'root',
})
export class DynamicInputPainterService {
	trimValue({ form, inputKey }: { form: FormGroup; inputKey: string }): void {
		const formControl = form.controls?.[inputKey];
		const value = formControl?.value;

		if (typeof value === 'string') {
			const trimmed = value.trim();
			if (trimmed !== value) {
				formControl.setValue(trimmed);
			}
		}
	}
}
