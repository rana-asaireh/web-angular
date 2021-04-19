import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { FilterOptions } from '@shared/models/dropdown-values.model';
import { Stage } from '@shared/models/stage.model';
import { StagesList } from '@shared/models/stages.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class StagesBuilderService {
	constructor(private http: HttpClient) {}

	getList(options: FilterOptions): Observable<StagesList> {
		return this.http.get<StagesList>(
			`${apiPaths.stagesBuilder.list}&page=${options?.page || '1'}
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}
			${options.status ? '&status=' + encodeURIComponent(options.status) : ''}
			${options.sortBy ? '&sort=' + encodeURIComponent(options.sortBy) : ''}`,
		);
	}

	createItem(body: any, order: number): Observable<any> {
		return this.http.post(`${apiPaths.stagesBuilder.create}`, {
			...body,
			order,
		});
	}
	updateItem(id: string, item: Stage): Observable<any> {
		const saveObject = {
			...item,
		};
		return this.http.put(`${apiPaths.stagesBuilder.update.replace('{id}', id)}`, saveObject);
	}

	deleteItem(id: string, restore?: boolean): Observable<any> {
		return this.http.delete(`${apiPaths.stagesBuilder.delete.replace('{id}', id)}&_restore=${restore}`);
	}

	loadActions(): Observable<any> {
		return this.http.get(`${apiPaths.stagesBuilder.getActions}`);
	}
}
