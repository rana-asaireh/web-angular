import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class ExportableFieldsService {
	formatSelectedFields({ formValues }: { formValues: { [key: string]: boolean } }): string[] {
		const payload: string[] = [];
		Object.entries(formValues).forEach(([key, value]) => {
			if (value) {
				payload.push(key);
			}
		});
		return payload;
	}
}
