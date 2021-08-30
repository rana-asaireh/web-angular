import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { LocationModel, LocationList, LocationGetModel } from '@shared/models/locations.model';

@Injectable({
	providedIn: 'root',
})
export class LocationsService {
	constructor(private http: HttpClient) {}

	getLocationsList(options: any): Observable<LocationList> {
		return this.http.get<LocationList>(`${apiPaths.admin.dropdownValues.locations.list}?page=${options?.page || '1'}
			${options.status ? '&status=' + encodeURIComponent(options.status) : ''}
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}`);
	}

	createLocation(location: LocationModel): Observable<any> {
		return this.http.post(apiPaths.admin.dropdownValues.locations.create, location);
	}

	updateLocation(id: string, locationInformation: LocationModel): Observable<any> {
		return this.http.put(apiPaths.admin.dropdownValues.locations.update.replace('{id}', id), locationInformation);
	}

	deleteLocation(id: string, restore?: boolean): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.locations.delete.replace('{id}', id)}?_restore=${restore}`,
		);
	}

	getLocationById(id: string): Observable<LocationGetModel> {
		return this.http.get<LocationGetModel>(apiPaths.admin.dropdownValues.locations.getItem.replace('{id}', id));
	}
}
