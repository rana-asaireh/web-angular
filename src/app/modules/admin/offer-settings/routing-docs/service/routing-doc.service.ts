import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

@Injectable({
	providedIn: 'root',
})
export class RoutingDocService {
	constructor(private http: HttpClient) {}

	/**
	 * get routing doc list
	 * @return Observable
	 */
	getAll(filter: {} = {}): Observable<any> {
		return this.http.get(apiPaths.admin.offerSettings.routingDocsList, { params: filter }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get routing doc item
	 * @return Observable
	 */
	getItem(id: string | null): Observable<any> {
		return this.http.get(apiPaths.admin.offerSettings.getRoutingDoc.replace('{id}', id as string)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * create new routing doc
	 * @return Observable
	 */
	create(routingDocData: any): Observable<any> {
		return this.http.post(apiPaths.admin.offerSettings.createRoutingDoc, routingDocData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update routing doc
	 * @return Observable
	 */
	update(routingDocData: any, id: string | null): Observable<any> {
		return this.http
			.put(apiPaths.admin.offerSettings.updateRoutingDoc.replace('{id}', id as string), routingDocData)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * delete routing doc
	 * @return Observable
	 */
	delete(id: string, restored: boolean = false): Observable<any> {
		return this.http
			.delete(
				`${apiPaths.admin.offerSettings.deleteRoutingDoc.replace('{id}', id as string)}?_restore=${restored}`,
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}
}
