import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class ApplicationRatingService {
	constructor(private http: HttpClient) {}

	submitRating(id: string, params: any): Observable<any> {
		return this.http.put(apiPaths.admin.talentAcquisition.rate.replace('{id}', id), params);
	}
}
