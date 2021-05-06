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
	createStageCategory(id: string, body: any): Observable<any> {
		return this.http.post(`${apiPaths.admin.stagesBuilder.createCategory.replace('{id}', id)}`, {
			...body,
		});
	}
	createStageCategoryItem(id: string, categoryId: string, body: any): Observable<any> {
		return this.http.post(
			`${apiPaths.admin.stagesBuilder.createCategoryItem
				.replace('{id}', id)
				.replace('{categoryId}', categoryId)}`,
			{
				...body,
			},
		);
	}
	updateStage(id: string, body: UpdateStageRequest): Observable<any> {
		return this.http.put(`${apiPaths.admin.stagesBuilder.update.replace('{id}', id)}`, body);
	}
	updateStageOrder(
		id: string,
		body: {
			order: number;
		},
	): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.stagesBuilder.updateOrder.replace('{id}', id).replace('{order}', body.order.toString())}`,
			{},
		);
	}
	updateStageCategory(id: string, categoryId: string, body: UpdateStageRequest): Observable<any> {
		const saveObject = {
			...body,
		};
		return this.http.put(
			`${apiPaths.admin.stagesBuilder.updateCategory.replace('{id}', id).replace('{categoryId}', categoryId)}`,
			saveObject,
		);
	}
	updateStageCategoryItem(id: string, categoryId: string, itemId: string, body: UpdateStageRequest): Observable<any> {
		const saveObject = {
			...body,
		};
		return this.http.put(
			`${apiPaths.admin.stagesBuilder.updateCategoryItem
				.replace('{id}', id)
				.replace('{categoryId}', categoryId)
				.replace('{itemId}', itemId)}`,
			saveObject,
		);
	}

	deleteStage(id: string, restore?: boolean): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.stagesBuilder.delete.replace('{id}', id)}${restore ? '?_restore=' + restore : ''}`,
		);
	}
	deleteStageCategory(stageId: string, categoryId: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.stagesBuilder.deleteCategory
				.replace('{id}', stageId)
				.replace('{categoryId}', categoryId)}`,
		);
	}
	deleteStageCategoryItem(stageId: string, categoryId: string, itemId: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.stagesBuilder.deleteCategoryItem
				.replace('{id}', stageId)
				.replace('{categoryId}', categoryId)
				.replace('{itemId}', itemId)}`,
		);
	}

	loadActions(): Observable<any> {
		return this.http.get(`${apiPaths.admin.stagesBuilder.getActions}`);
	}
}
