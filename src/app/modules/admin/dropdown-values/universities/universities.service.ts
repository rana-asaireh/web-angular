import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { UniversitiesList } from '@shared/models/universities.model';
import { FilterOptions } from '@shared/models/dropdown-values.model';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { FilterStatusOptions } from '@shared/models/user.model';
import { map } from 'rxjs/operators';
import { ListService } from '../list/list.service';
import { TranslationDropdownValue } from '@shared/models/translations.model';
import { ProcessFiltersService } from '../../talent-acquisition/candidate-search/candidates-list/process-filters.service';

@Injectable({
	providedIn: 'root',
})
export class UniversitiesService {
	constructor(
		private http: HttpClient,
		private listService: ListService,
		private processFilterService: ProcessFiltersService,
	) {}

	geUniversitiesList(
		options: FilterOptions = { page: 1, name: '', status: FilterStatusOptions.ACTIVE },
		countryId: string,
		type: string,
	): Observable<UniversitiesList> {
		return this.http
			.get<UniversitiesList>(
				`${apiPaths.admin.dropdownValues.universities.list
					.replace('{country_id}', countryId)
					.replace('{type}', type)}&page=${options?.page || '1'}
				${options.name ? '&name=' + encodeURIComponent(options.name) : ''}
				${options.status ? '&status=' + encodeURIComponent(options.status) : ''}`,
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

	createUniversity(name: string, type: string, order: number, countryId: string, translations: any): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.universities.create.replace('{type}', type)}`, {
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: name,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: name,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST_ENABLED]: type === DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER_ENABLED]: type === DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			order,
			country_id: countryId,
			translations,
		});
	}
	updateUniversity(
		id: string,
		name: string,
		type: string,
		order: number,
		countryId: string,
		translations: TranslationDropdownValue,
	): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.universities.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				order,
				type,
				country_id: countryId,
				translations,
			},
		);
	}

	deleteUniversity(id: string, type: string, restore?: boolean): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.universities.delete
				.replace('{id}', id)
				.replace('{type}', type)}&_restore=${restore}`,
		);
	}
}
