import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class OfferRequisitionService {
	constructor(private http: HttpClient) {}

	get(): Observable<any> {
		return this.http.get(`${apiPaths.admin.offerSettings.offerRequisition}`);
	}

	update(payload = {}): Observable<any> {
		// payload.approvers_first = true;
		return this.http.put(`${apiPaths.admin.offerSettings.offerRequisition}`, payload);
	}
}
