import { Injectable } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { CandidateData } from '@shared/models/agency.model';
import { UploadCandidateCVForJobResponse } from '@shared/models/applicant';
import { ReferCandidateResponse, SaveCandidateReferralParams } from '@shared/models/job-post.model';
import { ReferredCandidate } from '@shared/models/job-post.model';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ReferCandidateFieldService {
	constructor(private http: HttpClient, private talentAcquisitionService: TalentAcquisitionService) {}

	getReferCandidateFields(): DynamicInput[] {
		return [
			{
				key: 'firstName',
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				label: 'job_seeker.first_name',
				placeholder: 'job_seeker.first_name',
				validations: { exists: true },
			},
			{
				key: 'lastName',
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				label: 'job_seeker.last_name',
				placeholder: 'job_seeker.last_name',
				validations: { exists: true },
			},
			{
				key: 'email',
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				label: 'job_seeker.email',
				placeholder: 'job_seeker.email',
				validations: { exists: true, isEmail: true },
			},
			{
				key: 'phone',
				type: INPUT_BUILDER_TYPES.PHONE,
				label: 'job_seeker.phone',
				placeholder: 'job_seeker.phone',
				validations: { exists: true },
			},
			{
				key: 'summary',
				type: INPUT_BUILDER_TYPES.FREE_TEXT,
				label: 'job_seeker.summary',
				placeholder: 'job_seeker.summary',
				config: {
					removeControllerOnDestroy: true,
					autoResize: true,
					hideTopLabel: true,
					rows: 12,
					maxRows: 20,
				},
			},
		];
	}

	saveCandidateReferral({
		data,
		jobPostId,
	}: SaveCandidateReferralParams): Observable<UploadCandidateCVForJobResponse> {
		const { firstName, lastName, email, phone, summary, cv } = data;

		const candidateData: Partial<CandidateData> = {
			first_name: firstName ?? '',
			last_name: lastName ?? '',
			email: email ?? '',
			mobile_number: phone ?? '',
		};

		// Only add summary and cv_link if they exist
		if (summary) {
			candidateData.summary = summary;
		}
		if (cv) {
			candidateData.cv_link = cv;
		}

		return this.talentAcquisitionService.referCandidate({
			jobseeker: candidateData as CandidateData,
			job_post: jobPostId,
		});
	}

	getAllReferredCandidates(): Observable<ReferredCandidate[]> {
		return this.talentAcquisitionService
			.getAllReferredCandidates()
			.pipe(map(data => (Array.isArray(data) ? data : data.docs)));
	}

	// TODO: This method is not used in the current code, will user it when BE ready
	getCandidateReferral(id: string): Observable<ReferCandidateResponse> {
		return this.http.get<ReferCandidateResponse>(`/api/candidate-referral/${id}`);
	}
}
