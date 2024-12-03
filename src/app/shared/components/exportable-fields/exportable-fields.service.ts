import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class ExportableFieldsService {
	getSelectedFields({ formValues }: { formValues: { [key: string]: boolean } }): string[] {
		return Object.keys(formValues).filter(key => formValues[key]);
	}
}
