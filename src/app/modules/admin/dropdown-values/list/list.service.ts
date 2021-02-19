import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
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
			${options.startWith ? '&start_with=' + encodeURIComponent(options.startWith) : ''}`,
		);
	}

	createItem(apiPathsObject: ApiPaths, name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPathsObject.create.replace('{type}', type)}`, {
			name,
			type,
			order,
		});
	}
	updateItem(apiPathsObject: ApiPaths, id: string, type: string, item: Item): Observable<any> {
		const saveObject = {
			name: item.name || item[type],
			order: item.order,
			type,
			experience_to: (item as any).experience_to,
			experience_from: (item as any).experience_from,
		};
		return this.http.put(`${apiPathsObject.update.replace('{id}', id).replace('{type}', type)}`, saveObject);
	}

	deleteItem(apiPathsObject: ApiPaths, id: string, type: string): Observable<any> {
		return this.http.delete(`${apiPathsObject.delete.replace('{id}', id).replace('{type}', type)}`);
	}
}
