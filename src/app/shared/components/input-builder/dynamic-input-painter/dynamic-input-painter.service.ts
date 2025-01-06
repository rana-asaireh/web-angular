import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Injectable({
	providedIn: 'root',
})
export class DynamicInputPainterService {
	constructor() {}

	trimValue({ form, inputName }: { form: FormGroup; inputName: string }): void {
		const formControl = form.controls?.[inputName];
		formControl?.setValue(formControl?.value?.trim());
	}
}
