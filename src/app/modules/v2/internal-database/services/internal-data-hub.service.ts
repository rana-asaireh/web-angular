import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { RegistrationFormStep } from '@shared/models/registration-form.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class InternalDataHubService {
	constructor(private http: HttpClient) {}

	moveToInternalDataHub({ id }: { id: string }): Observable<{}> {
		return this.http.put(apiPaths.admin.internalDataHub.moveToInternalDataHub.replace('{id}', id), {});
	}

	getInternalDataHubFields({ id }: { id: string }): Observable<any> {
		return this.http.get(apiPaths.admin.internalDataHub.getInternalDataHubFields.replace('{id}', id));
	}

	updateInternalDatabaseFields({ id, payload }: { id: string; payload: RegistrationFormStep }): Observable<any> {
		return this.http.put(apiPaths.admin.internalDataHub.updateInternalDataHubFields.replace('{id}', id), payload);
	}
}
