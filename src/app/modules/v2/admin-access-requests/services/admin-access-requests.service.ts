import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
	AdminAccessRequest,
	AdminAccessRequestList,
	UpdateAccessRequestStatus,
} from '../models/admin-access-request.model';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class AdminAccessRequestsService {
	constructor(private http: HttpClient) {}

	getList(params?: { [key: string]: string | number }): Observable<AdminAccessRequestList> {
		return this.http.get<AdminAccessRequestList>(apiPaths.admin.adminAccessRequests.list, { params });
	}

	getById(id: string): Observable<AdminAccessRequest> {
		return this.http.get<AdminAccessRequest>(apiPaths.admin.adminAccessRequests.getById.replace('{id}', id));
	}

	updateStatus(id: string, data: UpdateAccessRequestStatus): Observable<AdminAccessRequest> {
		return this.http.put<AdminAccessRequest>(
			apiPaths.admin.adminAccessRequests.updateStatus.replace('{id}', id),
			data,
		);
	}
}
