import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { ApiPaths, FilterOptions, Item, List } from '@shared/models/dropdown-values.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class ListService {
	constructor(private http: HttpClient) {}

	getList(apiPathsObject: ApiPaths, options: FilterOptions, type: string): Observable<List> {
		return this.http.get<List>(
			`${apiPathsObject.list.replace('{type}', type)}&page=${options?.page || '1'}
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}
			${options.status ? '&status=' + encodeURIComponent(options.status) : ''}
			${options.startWith ? '&start_with=' + encodeURIComponent(options.startWith) : ''}
			${options.sortBy ? '&sort=' + encodeURIComponent(options.sortBy) : ''}`,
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
}
