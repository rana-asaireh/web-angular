import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { Requisition } from '@shared/models/requisition.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class RequisitionsService {
	constructor(private http: HttpClient) {}

	get(type: string): Observable<Requisition> {
		return this.http.get<Requisition>(apiPaths.admin.requisitions.get.replace('{type}', type));
	}

	update(type: string, body: Requisition): Observable<Requisition> {
		return this.http.put<Requisition>(apiPaths.admin.requisitions.update.replace('{type}', type), body);
	}
}
