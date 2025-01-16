import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Injectable({
	providedIn: 'root',
})
export class DynamicInputPainterService {
	trimValue({ form, inputKey }: { form: FormGroup; inputKey: string }): void {
		const formControl = form.controls?.[inputKey];
		formControl?.setValue(formControl?.value?.trim());
	}
}
