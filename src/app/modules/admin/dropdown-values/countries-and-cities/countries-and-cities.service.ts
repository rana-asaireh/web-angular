import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, CountriesList, CitiesList } from 'src/app/shared/models/countries-and-cities.model';

@Injectable({
	providedIn: 'root',
})
export class CountriesAndCitiesService {
	constructor(private http: HttpClient) {}

	getCountriesList(options: FilterOptions, type: string): Observable<CountriesList> {
		return this.http.get<CountriesList>(
			`${apiPaths.admin.dropdownValues.countries.list.replace('{type}', type)}&page=${options?.page || '1'}${
				options.name ? '&name=' + encodeURIComponent(options.name) : ''
			}${options.status ? '&status=' + encodeURIComponent(options.status) : ''}`,
		);
	}
	getCountryData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.cities.find}/${id}`);
	}

	createCountry(data: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.cities.create}`, data);
	}

	deleteCountry(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.dropdownValues.cities.delete}/${id}`);
	}

	getCitiesList(options: FilterOptions, countryId: string, type: string): Observable<CountriesList> {
		return this.http.get<CountriesList>(
			`${apiPaths.admin.dropdownValues.cities.list
				.replace('{country_id}', countryId)
				.replace('{type}', type)}&page=${options?.page || '1'}${
				options.name ? '&name=' + encodeURIComponent(options.name) : ''
			}${options.status ? '&status=' + encodeURIComponent(options.status) : ''}`,
		);
	}
}
