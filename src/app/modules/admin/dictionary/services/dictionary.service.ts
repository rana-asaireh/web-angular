import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { DictionaryItem } from '@shared/models/dictionary.model';

@Injectable({
	providedIn: 'root',
})
export class DictionaryService {
	constructor(private http: HttpClient) {}

	getAll(): Observable<any> {
		return this.http.get(apiPaths.admin.dictionary.getAll).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	createItem(dictionaryItem: DictionaryItem): Observable<any> {
		return this.http.post(apiPaths.admin.dictionary.create, dictionaryItem).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	updateItem(id: string, dictionaryItem: DictionaryItem): Observable<any> {
		return this.http.put(apiPaths.admin.dictionary.update.replace('{id}', id), dictionaryItem).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	deleteItem(id: string): Observable<any> {
		return this.http.delete(apiPaths.admin.dictionary.delete.replace('{id}', id)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getCategories(): Observable<string[]> {
		return this.http.get(apiPaths.admin.dictionary.categories).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getItemsByCategory(category: string): Observable<any> {
		// set this back to CategoryDictionaryItemsGetModel
		return this.http.get(apiPaths.admin.dictionary.getByCategory.replace('{name}', category)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
