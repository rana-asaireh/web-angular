import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, CountriesList, CitiesList } from 'src/app/shared/models/countries-and-cities.model';
import { UniversitiesList } from 'src/app/shared/models/universities.model';

@Injectable({
	providedIn: 'root',
})
export class UniversitiesService {
	type = 'jobseeker';
	constructor(private http: HttpClient) {}

	getCountriesList(options: FilterOptions): Observable<CountriesList> {
		return this.http.get<CountriesList>(
			`${apiPaths.admin.dropdownValues.countries.list.replace('{type}', this.type)}&page=${options?.page || '1'}${
				options.name ? '&name=' + encodeURIComponent(options.name) : ''
			}`,
		);
	}

	geUniversitiesList(options: FilterOptions, countryId: string): Observable<UniversitiesList> {
		return this.http.get<UniversitiesList>(
			`${apiPaths.admin.dropdownValues.universities.list
				.replace('{country_id}', countryId)
				.replace('{type}', this.type)}&page=${options?.page || '1'}${
				options.name ? '&name=' + encodeURIComponent(options.name) : ''
			}`,
		);
	}
}
