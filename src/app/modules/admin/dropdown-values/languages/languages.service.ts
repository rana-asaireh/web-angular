import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, LanguagesList } from 'src/app/shared/models/languages.model';

@Injectable({
	providedIn: 'root',
})
export class LanguagesService {
	type = 'jobseeker';

	constructor(private http: HttpClient) {}

	getLanguagesList(options: FilterOptions, type: string): Observable<LanguagesList> {
		return this.http.get<LanguagesList>(
			`${apiPaths.admin.dropdownValues.languages.list.replace('{type}', type)}&page=
			${options?.page || '1'}
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}
			${options.status ? '&status=' + encodeURIComponent(options.status) : ''}`,
		);
	}
	getSectorData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.languages.find}/${id}`);
	}

	createSector(data: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.languages.create}`, data);
	}

	deleteSector(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.dropdownValues.languages.delete}/${id}`);
	}
}
