import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { FilterOptions } from '@shared/models/dropdown-values.model';
import { Stage } from '@shared/models/stage.model';
import { StagesList, UpdateStageRequest } from '@shared/models/stages.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class StagesBuilderService {
	constructor(private http: HttpClient) {}

	getList(options: FilterOptions): Observable<StagesList> {
		return this.http.get<StagesList>(
			`${apiPaths.admin.stagesBuilder.stagesList}?page=${options?.page || '1'}
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}
			${options.status ? '&status=' + encodeURIComponent(options.status) : ''}
			${options.sortBy ? '&sort=' + encodeURIComponent(options.sortBy) : ''}`,
		);
	}

	getStageDetails(id: string): Observable<Stage> {
		return this.http.get<Stage>(`${apiPaths.admin.stagesBuilder.stagesDetails.replace('{id}', id)}`);
	}

	createStage(body: any): Observable<any> {
		return this.http.post(`${apiPaths.admin.stagesBuilder.create}`, {
			...body,
		});
	}
	updateStage(id: string, body: UpdateStageRequest): Observable<any> {
		const saveObject = {
			...body,
		};
		return this.http.put(`${apiPaths.admin.stagesBuilder.update.replace('{id}', id)}`, saveObject);
	}

	deleteStage(id: string, restore?: boolean): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.stagesBuilder.delete.replace('{id}', id)}${restore ? '&_restore' + restore : ''}`,
		);
	}

	loadActions(): Observable<any> {
		return this.http.get(`${apiPaths.admin.stagesBuilder.getActions}`);
	}
}
