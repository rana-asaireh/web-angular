import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { FilterStatusOptions } from '@shared/models/user.model';
import { apiPaths } from '@shared/api-paths';
import { CitiesList, CountriesList, FilterOptions } from '@shared/models/countries-and-cities.model';
import { map } from 'rxjs/operators';
import { ListService } from '../list/list.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';

@Injectable({
	providedIn: 'root',
})
export class CountriesAndCitiesService {
	constructor(
		private http: HttpClient,
		private listService: ListService,
		private processFilterService: ProcessFiltersService,
	) {}

	filterOptions(options: FilterOptions): FilterOptions {
		Object.keys(options).forEach(key => {
			if (!options[key]) {
				delete options[key];
			}
		});
		if (options.name) {
			options.name = options.name;
		}
		if (!options.page) {
			options.page = 1;
		}
		return options;
	}

	getCountriesList(
		options: FilterOptions = { page: 1, name: '', status: FilterStatusOptions.ACTIVE },
		type: string,
	): Observable<CountriesList> {
		options.sort = `${type}:asc`;
		return this.http
			.get<CountriesList>(`${apiPaths.admin.dropdownValues.countries.list.replace('{type}', type)}`, {
				params: this.filterOptions(options) as any,
			})
			.pipe(
				map((data: any) => {
					const response = this.processFilterService.parseResponse({
						data,
						page: options?.page || 1,
					});
					return response.responseData;
				}),
				map((data: any) => {
					const translatedItems = this.listService.translateDropDown(data.docs);
					if (translatedItems?.length) {
						data.docs = translatedItems;
					}
					return data;
				}),
			);
	}

	getCitiesList(
		countryId: string = '',
		options: FilterOptions = { page: 1, name: '', status: FilterStatusOptions.ACTIVE },
		type: string,
	): Observable<CitiesList> {
		options.sort = `${type}:asc`;
		return this.http
			.get<CitiesList>(
				`${apiPaths.admin.dropdownValues.cities.list
					.replace('{country_id}', countryId)
					.replace('{type}', type)}`,
				{ params: this.filterOptions(options) as any },
			)
			.pipe(
				map((data: any) => {
					const response = this.processFilterService.parseResponse({
						data,
						page: options?.page || 1,
					});
					return response.responseData;
				}),
				map((data: any) => {
					if (this.listService.translateDropDown(data.docs).length) {
						data.docs = this.listService.translateDropDown(data.docs);
					}

					return data;
				}),
			);
	}
}
