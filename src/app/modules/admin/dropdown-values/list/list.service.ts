import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { DROPDOWN_VALUES_SECTION_TYPES, LANGUAGE, LIMIT_10 } from '@shared/constants';
import { ApiPaths, FilterOptions, Item, List } from '@shared/models/dropdown-values.model';
import { Observable } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { map } from 'rxjs/operators';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class ListService {
	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private processFilterService: ProcessFiltersService,
	) {}

	getList(apiPathsObject: ApiPaths, options: FilterOptions, type: string): Observable<List> {
		const path = options.selectedCountry
			? apiPathsObject.list.replace('{type}', type).replace('{country_id}', options.selectedCountry)
			: apiPathsObject.list.replace('{type}', type);
		return this.http
			.get<List>(
				`${path}&page=${options?.page || '1'}
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}
			${options.status ? '&status=' + encodeURIComponent(options.status) : ''}
			${options.startWith ? '&start_with=' + encodeURIComponent(options.startWith) : ''}
			${options.sortBy ? '&sort=' + encodeURIComponent(options.sortBy) : ''}
			${options.exact_match ? '&exact_match=' + options.exact_match : ''}
			${'&limit=' + (options.limit || LIMIT_10)}`,
			)
			.pipe(
				map((data: any) => {
					if (apiPathsObject === apiPaths.admin.dropdownValues.skills) {
						return data;
					}
					const response = this.processFilterService.parseResponse({
						data,
						page: options?.page || 1,
					});
					return response.responseData;
				}),
				map((data: any) => {
					if (this.translateDropDown(data.docs).length) {
						data.docs = this.translateDropDown(data.docs);
					}

					return data;
				}),
			);
	}

	getItem(apiPathsObject: ApiPaths, id: string, type: string): Observable<any> {
		return this.http.get(`${apiPathsObject.get.replace('{id}', id).replace('{type}', type)}`);
	}

	createItem(apiPathsObject: ApiPaths, body: any, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPathsObject.create.replace('{type}', type)}`, {
			...body,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: body.name,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: body.name,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST_ENABLED]: type === DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER_ENABLED]: type === DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			order,
		});
	}
	updateItem(apiPathsObject: ApiPaths, id: string, type: string, item: Item): Observable<any> {
		const saveObject = {
			...item,
			type,
		};
		return this.http.put(`${apiPathsObject.update.replace('{id}', id).replace('{type}', type)}`, saveObject);
	}

	deleteItem(apiPathsObject: ApiPaths, id: string, type: string, restore?: boolean): Observable<any> {
		return this.http.delete(
			`${apiPathsObject.delete.replace('{id}', id).replace('{type}', type)}&_restore=${restore}`,
		);
	}

	translateDropDown(list: any): any {
		const lang = this.currentUserService.getCurrentLanguage();
		let formattedData = [];

		if (lang !== LANGUAGE.EN) {
			formattedData = list.map((item: DropdownListItem) => {
				return {
					...item,
					job_post: item.translations?.AR.job_post,
					job_seeker: item.translations?.AR.job_seeker,
				};
			});
		}

		return formattedData;
	}
}
