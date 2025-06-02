import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
	AdminAccessRequestItem,
	AdminAccessRequestList,
	UpdateAccessRequestStatus,
} from '../models/admin-access-request.model';
import { apiPaths } from '@shared/api-paths';
import { Params } from '@angular/router';

@Injectable({
	providedIn: 'root',
})
export class AdminAccessRequestsService {
	constructor(private http: HttpClient) {}

	getList(params?: Params): Observable<AdminAccessRequestList> {
		return this.http.get<AdminAccessRequestList>(apiPaths.admin.adminAccessRequests.list, { params });
	}

	getById({ id }: { id: string }): Observable<AdminAccessRequestItem> {
		return this.http.get<AdminAccessRequestItem>(apiPaths.admin.adminAccessRequests.getById.replace('{id}', id));
	}

	updateStatus({ id, data }: { id: string; data: UpdateAccessRequestStatus }): Observable<AdminAccessRequestItem> {
		return this.http.put<AdminAccessRequestItem>(
			apiPaths.admin.adminAccessRequests.updateStatus.replace('{id}', id),
			data,
		);
	}
}
