import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { FilterStatusOptions } from '@shared/models/user.model';
import { apiPaths } from '@shared/api-paths';
import { CitiesList, CountriesList, FilterOptions } from '@shared/models/countries-and-cities.model';
import { map } from 'rxjs/operators';
import { ListService } from '../list/list.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants/inputs';
import { Translation } from '@shared/models/translations.model';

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
	getCountryData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.cities.find}/${id}`);
	}

	createCountry({
		name,
		type,
		order,
		translations,
		nationality_translations,
	}: {
		name: string;
		type: string;
		order: number;
		translations: Translation;
		nationality_translations: Translation;
	}): Observable<any> {
		console.log('here', nationality_translations);
		return this.http.post(`${apiPaths.admin.dropdownValues.countries.create.replace('{type}', type)}`, {
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: name,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: name,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST_ENABLED]: type === DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER_ENABLED]: type === DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			order,
			translations,
			nationality_translations,
		});
	}
	updateCountry({
		id,
		name,
		type,
		order,
		translations,
		nationality_translations,
	}: {
		id: string;
		name: string;
		type: string;
		order: number;
		translations: Translation;
		nationality_translations: Translation;
	}): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.countries.update.replace('{id}', id).replace('{type}', type)}`,
			{ name, type, order, translations, nationality_translations },
		);
	}

	deleteCountry(id: string, type: string, restore?: boolean): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.countries.delete
				.replace('{id}', id)
				.replace('{type}', type)}&_restore=${restore}`,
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

	createCity(name: string, type: string, order: number, countryId: string, translations: any): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.cities.create.replace('{type}', type)}`, {
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: name,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: name,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST_ENABLED]: type === DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER_ENABLED]: type === DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			order,
			country_id: countryId,
			translations,
		});
	}
	updateCity(id: string, name: string, type: string, order: number, translations: any): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.cities.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
				translations,
			},
		);
	}

	deleteCity(id: string, type: string, restore?: boolean): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.cities.delete
				.replace('{id}', id)
				.replace('{type}', type)}&_restore=${restore}`,
		);
	}
}
