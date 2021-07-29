import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class LocationsService {
	constructor(private http: HttpClient) {}

	getLocationsList(page: number): Observable<any> {
		return this.http.get<any>(`${apiPaths.admin.dropdownValues.locations.list}?page=${page}`);
	}

	createLocation(): Observable<any> {
		return this.http.post(apiPaths.admin.dropdownValues.locations.create, {});
	}

	updateLocation(id: string): Observable<any> {
		return this.http.put(`${apiPaths.admin.dropdownValues.locations.update.replace('{id}', id)}`, {});
	}

	deleteLocation(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.dropdownValues.locations.delete.replace('{id}', id)}`);
	}
}
