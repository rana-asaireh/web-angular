import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { DynamicDocument } from '@shared/models/dynamic-document.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class DynamicDocumentService {
	constructor(private http: HttpClient) {}

	getAll(params: any = {}): Observable<any> {
		return this.http.get(apiPaths.admin.dynamicDocuments.getAll, { params });
	}

	getById(id: string): Observable<any> {
		return this.http.get(apiPaths.admin.dynamicDocuments.getById.replace('{id}', id));
	}

	deleteDocument(id: string, restore: boolean): Observable<any> {
		return this.http.delete(apiPaths.admin.dynamicDocuments.delete.replace('{id}', id) + '?restore=' + restore);
	}

	createDocument(data: DynamicDocument): Observable<any> {
		return this.http.post(apiPaths.admin.dynamicDocuments.create, data);
	}

	updateDocument(id: string, data: DynamicDocument): Observable<any> {
		return this.http.put(apiPaths.admin.dynamicDocuments.update.replace('{id}', id), data);
	}

	getVariables(): Observable<any> {
		return this.http.get(apiPaths.admin.dynamicDocuments.getVariables);
	}
}
