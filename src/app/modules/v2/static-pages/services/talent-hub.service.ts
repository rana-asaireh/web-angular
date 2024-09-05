import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { TalentHubSubmission } from '@shared/models/talent-hub.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class TalentHubService {
	constructor(private httpClient: HttpClient) {}

	create(data: TalentHubSubmission): Observable<TalentHubSubmission> {
		return this.httpClient.post<TalentHubSubmission>(apiPaths.talentHub.submissions.create, data);
	}
}
