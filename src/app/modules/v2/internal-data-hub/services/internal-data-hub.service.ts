import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DropdownItem } from '@shared/models/dropdown-list-item.model';
import { InternalDataHubData } from '@shared/models/internal-data-hub.model';
import {
	RegistrationForm,
	RegistrationFormSection,
	RegistrationFormStep,
} from '@shared/models/registration-form.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class InternalDataHubService {
	constructor(private http: HttpClient) {}

	moveToInternalDataHub({ id }: { id: string }): Observable<{}> {
		return this.http.put(apiPaths.admin.internalDataHub.moveToInternalDataHub.replace('{id}', id), {});
	}

	getInternalDataHubFields({ id }: { id: string }): Observable<InternalDataHubData> {
		return this.http.get<InternalDataHubData>(
			apiPaths.admin.internalDataHub.getInternalDataHubFields.replace('{id}', id),
		);
	}

	updateInternalDatabaseFields({ id, payload }: { id: string; payload: RegistrationFormStep }): Observable<{}> {
		return this.http.put(apiPaths.admin.internalDataHub.updateInternalDataHubFields.replace('{id}', id), payload);
	}

	handleMultipleDropdownListValue({
		registrationForm,
		internalDataHubValues,
	}: {
		registrationForm: RegistrationForm;
		internalDataHubValues: any;
	}): void {
		registrationForm.steps[0].sections.forEach((section: RegistrationFormSection) => {
			section.fields.forEach(field => {
				if (
					field.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST &&
					field.multiple &&
					internalDataHubValues[field.key]
				) {
					internalDataHubValues[field.key] = internalDataHubValues[field.key].map(
						(option: DropdownItem) => option?._id || option,
					);
				}
			});
		});
	}
}
