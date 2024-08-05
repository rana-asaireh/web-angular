import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FilterOptions } from '@shared/models/dropdown-values.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AddUpdateSystemLanguage, SystemLanguage, SystemLanguages } from '@shared/models/system-languages.model';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class DictionaryLanguagesService {
	private languageObservable = new BehaviorSubject<any>({});
	languageObservable$ = this.languageObservable.asObservable();
	constructor(private http: HttpClient) {}

	getDictionaryLanguagesList(apiPath: string, params?: FilterOptions): Observable<SystemLanguages> {
		return this.http
			.get<SystemLanguages>(apiPath, { params: params as any })
			.pipe(
				map((data: SystemLanguages) => {
					this.languageObservable.next(data);
					return data;
				}),
			);
	}

	getDictionaryDefaultLanguage(): Observable<SystemLanguage> {
		return this.http.get<SystemLanguage>(apiPaths.dictionaryLanguages.defaultLanguage);
	}

	createDictionaryLanguage(apiPath: string, body: AddUpdateSystemLanguage): Observable<SystemLanguage> {
		return this.http.post<SystemLanguage>(apiPath, {
			...body,
		});
	}
	updateDictionaryLanguage(apiPath: string, id: string, body: AddUpdateSystemLanguage): Observable<SystemLanguage> {
		return this.http.put<SystemLanguage>(`${apiPath.replace('{id}', id)}`, body);
	}

	deleteDictionaryLanguage(apiPath: string, id: string, restore?: boolean): Observable<SystemLanguage> {
		return this.http.delete<SystemLanguage>(`${apiPath.replace('{id}', id)}?_restore=${restore}`);
	}

	setPreferredDictionaryLanguage(language: string): Observable<SystemLanguage> {
		return this.http.put<SystemLanguage>(`${apiPaths.dictionaryLanguages.setPreferredLanguage}`, {
			lang: language,
		});
	}
}
