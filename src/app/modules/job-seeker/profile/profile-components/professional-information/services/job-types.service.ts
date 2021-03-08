import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class JobTypesService {
	constructor(private httpClient: HttpClient) {}
	get(): Observable<any> {
		return this.httpClient.get(apiPaths.admin.dropdownValues.job_types.list);
	}
}
