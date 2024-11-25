import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Injectable({
	providedIn: 'root',
})
export class ExportableFieldsService {
	formatSelectedFields({ formGroup }: { formGroup: FormGroup }): string[] {
		const payload: string[] = [];
		Object.entries(formGroup.value).forEach(([key, value]) => {
			if (value) {
				payload.push(key);
			}
		});
		return payload;
	}
}
