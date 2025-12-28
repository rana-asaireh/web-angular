import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { Stage } from '@shared/models/stages.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class ShlIntegrationService {
	constructor(private http: HttpClient) {}

	getAssessmentsPackages(): Observable<string[]> {
		return this.http.get<string[]>(apiPaths.shl.getAssessmentsPackages);
	}

	inviteApplicant({
		applicantId,
		assessmentPackage,
	}: {
		applicantId: string;
		assessmentPackage: string;
	}): Observable<Object> {
		return this.http.post(apiPaths.shl.inviteApplicant.replace('{id}', applicantId), {
			assessment_package: assessmentPackage,
		});
	}

	isShlStage({ currentStage }: { currentStage: Stage }): boolean {
		return currentStage?.actions?.[0]?.name === STAGE_ACTIONS.SHL;
	}
}
