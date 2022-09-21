import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { CategoryDictionaryItemsGetModel, Dictionary, DictionaryLanguage } from '@shared/models/dictionary.model';
import * as en from '../../../../../../en.json';
import * as ar from '../../../../../../ar.json';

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

	createItem(dictionaryItem: Dictionary): Observable<any> {
		return this.http.post(apiPaths.admin.dictionary.create, dictionaryItem).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	updateItem(id: string, dictionaryItem: Dictionary): Observable<any> {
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

	getItemsByCategory(category: string, options: any): Observable<CategoryDictionaryItemsGetModel> {
		const url = `${apiPaths.admin.dictionary.getByCategory.replace('{name}', category)}
		?sort=${options.sort || ''}&page=${options.page || ''}&term=${options.term || ''}`;
		return this.http.get(url).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	syncTranslations(): Observable<any> {
		const translations = {
			en: this.prepareTranslationsForSync(en.default),
			ar: this.prepareTranslationsForSync(ar.default),
		};
		return this.http.put(apiPaths.admin.dictionary.sync, translations).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	prepareTranslationsForSync(translationsObj: any): any {
		const result: any = {};
		Object.keys(translationsObj).forEach(key => {
			result[key] = {};
			Object.keys(translationsObj[key]).forEach(subKey => {
				if (typeof translationsObj[key][subKey] === 'object') {
					Object.keys(translationsObj[key][subKey]).forEach(innerKey => {
						result[key][`${subKey}.${innerKey}`] = translationsObj[key][subKey][innerKey];
					});
				} else {
					result[key][subKey] = translationsObj[key][subKey];
				}
			});
		});
		return result;
	}

	getAllLanguages(): Observable<DictionaryLanguage[]> {
		return this.http.get(apiPaths.admin.dictionary.getAllLanguages).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
