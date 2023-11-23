import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import {
	CategoryDictionaryItemsGetModel,
	Dictionary,
	DictionaryCategory,
	DictionaryItemGetModel,
	DictionaryLanguage,
} from '@shared/models/dictionary.model';
import { Injectable } from '@angular/core';
import { removeNonWord, sentenceCase } from '@shared/utilities/string';
const en = require('src/assets/dist/en.json');
const ar = require('src/assets/dist/ar.json');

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

	getCategories(): Observable<DictionaryCategory[]> {
		return this.http.get<string[]>(apiPaths.admin.dictionary.categories).pipe(
			map((data: string[]) => {
				return data.map(category => {
					return {
						label: sentenceCase(removeNonWord(category, ' ')),
						category,
					};
				});
			}),
		);
	}

	getItemsByCategory(category: string, options: any): Observable<CategoryDictionaryItemsGetModel> {
		const url = `${apiPaths.admin.dictionary.getByCategory.replace('{name}', category)}`;
		return this.http.get(url, { params: options }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	syncTranslations(): Observable<any> {
		const translations = {
			en: this.prepareTranslationsForSync(en),
			ar: this.prepareTranslationsForSync(ar),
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

	getTranslations(params: { [key: string]: string | number }): Observable<CategoryDictionaryItemsGetModel> {
		return this.http
			.get<CategoryDictionaryItemsGetModel>(apiPaths.admin.dictionary.getTranslations, { params })
			.pipe(
				map((data: CategoryDictionaryItemsGetModel) => {
					data.docs.forEach((value: DictionaryItemGetModel) => {
						value.category = sentenceCase(removeNonWord(value.category, ' '));
					});
					return data;
				}),
			);
	}
}
