import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, LanguagesList } from 'src/app/shared/models/languages.model';

@Injectable({
	providedIn: 'root',
})
export class LanguagesService {
	constructor(private http: HttpClient) {}

	getLanguagesList(options: FilterOptions, type: string): Observable<LanguagesList> {
		return this.http.get<LanguagesList>(
			`${apiPaths.admin.dropdownValues.languages.list.replace('{type}', type)}&page=
			${options?.page || '1'}
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}
			${options.status ? '&status=' + encodeURIComponent(options.status) : ''}`,
		);
	}
	createLanguage(name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.languages.create.replace('{type}', type)}`, {
			name,
			type,
			order,
		});
	}
	updateLanguage(id: string, name: string, type: string, order: number): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.languages.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
			},
		);
	}

	deleteLanguage(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.languages.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
