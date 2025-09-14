import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { Stage } from '@shared/models/stages.model';
import { Observable } from 'rxjs';
import { HrAvatarIntegrationItemResponse, HrAvatarIntegrationStatusResult } from './models/hr-avatar.interface';

@Injectable({
	providedIn: 'root',
})
export class HrAvatarIntegrationService {
	constructor(private http: HttpClient) {}

	getAssessments(): Observable<HrAvatarIntegrationItemResponse[]> {
		return this.http.get<HrAvatarIntegrationItemResponse[]>(apiPaths.hrAvatar.getAssessmentList);
	}

	getAssessmentsStatus({
		applicantId,
		stageId,
	}: {
		applicantId: string;
		stageId: string;
	}): Observable<HrAvatarIntegrationStatusResult> {
		return this.http.get<HrAvatarIntegrationStatusResult>(
			apiPaths.hrAvatar.getStatus.replace('{application_id}', applicantId).replace('{stage_id}', stageId),
		);
	}

	submitAssessment({
		applicantId,
		assessmentPackage,
	}: {
		applicantId: string;
		assessmentPackage: string;
	}): Observable<Object> {
		return this.http.post(apiPaths.hrAvatar.submitAssessment.replace('{id}', applicantId), {
			assessment_id: assessmentPackage,
		});
	}

	isHrAvatarStage({ currentStage }: { currentStage: Stage }): boolean {
		return currentStage?.actions?.[0]?.name === STAGE_ACTIONS.HR_AVATAR_INTEGRATION;
	}
}
