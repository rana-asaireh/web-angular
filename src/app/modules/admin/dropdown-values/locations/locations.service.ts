import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { LocationModel, LocationList, LocationGetModel } from '@shared/models/locations.model';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { map } from 'rxjs/operators';
import { MapComponent } from '@shared/components/map/map.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Injectable({
	providedIn: 'root',
})
export class LocationsService {
	constructor(
		private http: HttpClient,
		private processFilterService: ProcessFiltersService,
		private modalService: NgbModal,
	) {}

	getLocationsList(options: any): Observable<LocationList> {
		return this.http
			.get<LocationList>(
				`${apiPaths.admin.dropdownValues.locations.list}?page=${options?.page || '1'}
			${options.status ? '&status=' + encodeURIComponent(options.status) : ''}
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}`,
			)
			.pipe(
				map((data: any) => {
					const response = this.processFilterService.parseResponse({
						data,
						page: options?.page || 1,
					});
					return response.responseData;
				}),
			);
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

	getLocationById(id: string, withDeleted = false): Observable<LocationGetModel> {
		return this.http.get<LocationGetModel>(
			apiPaths.admin.dropdownValues.locations.get.replace('{id}', id) + '?withDeleted=' + withDeleted,
		);
	}
	openLocationOnMap(location: LocationGetModel): void {
		const modalReference = this.modalService.open(MapComponent, {
			centered: true,
			size: 'lg',
			backdropClass: 'w-100 h-100',
		});
		modalReference.componentInstance.isModalMode = true;
		modalReference.componentInstance.placeToSearchFor = location.address;
		modalReference.componentInstance.width = '100%';
		modalReference.componentInstance.height = '500';
		modalReference.result.then(
			() => {},
			() => {},
		);
	}
}
