import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, CountriesList, CitiesList } from 'src/app/shared/models/countries-and-cities.model';

@Injectable({
	providedIn: 'root',
})
export class CountriesAndCitiesService {
	type = 'jobseeker';
	constructor(private http: HttpClient) {}

	getCountriesList(options: FilterOptions): Observable<CountriesList> {
		return this.http.get<CountriesList>(
			`${apiPaths.admin.dropdownValues.countries.list.replace('{type}', this.type)}&limit=1000&page=${
				options?.page || '1'
			}${options.name ? '&name=' + encodeURI(options.name) : ''}`,
		);
	}
	getCountryData(_id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.cities.find}/${_id}`);
	}

	createCountry(data: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.cities.create}`, data);
	}

	deleteCountry(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.dropdownValues.cities.delete}/${id}`);
	}

	getCitiesList(options: FilterOptions, country_id: string): Observable<CountriesList> {
		//TODO use country id
		return this.http.get<CountriesList>(
			`${apiPaths.admin.dropdownValues.cities.list
				.replace('{country_id}', country_id)
				.replace('{type}', this.type)}&page=${options?.page || '1'}${
				options.name ? '&name=' + encodeURI(options.name) : ''
			}`,
		);
	}
}
