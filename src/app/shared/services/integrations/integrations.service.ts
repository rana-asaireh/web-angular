import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { BayanatiGradePayload } from '@shared/models/integrations.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class IntegrationsService {
	constructor(private http: HttpClient) {}

	pushBayanatiGrad(bayanatiGradePayload: BayanatiGradePayload): Observable<any> {
		return this.http.post<any>(apiPaths.integrations.bayanati, bayanatiGradePayload);
	}
}
