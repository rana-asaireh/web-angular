import { Injectable } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { Observable } from 'rxjs';
import { CandidateData } from '@shared/models/agency.model';
import { UploadCandidateCVForJobResponse } from '@shared/models/applicant';
import { map } from 'rxjs/operators';
import { HttpClient, HttpParams } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { ElasticResponse } from '@shared/models/elastic.model';
import { addCandidateReferralPayload } from '@shared/models/referred-candidate';
import { objectWithoutNullableData } from '@shared/utilities/object';

@Injectable({ providedIn: 'root' })
export class ReferCandidateFieldService {
	firstNameField: DynamicInput = {
		key: 'firstName',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'job_seeker.first_name',
		placeholder: 'job_seeker.first_name',
		validations: { exists: true },
	};

	lastNameField: DynamicInput = {
		key: 'lastName',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'job_seeker.last_name',
		placeholder: 'job_seeker.last_name',
		validations: { exists: true },
	};

	emailField: DynamicInput = {
		key: 'email',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'job_seeker.email',
		placeholder: 'job_seeker.email',
		validations: { exists: true, isEmail: true },
	};

	phoneField: DynamicInput = {
		key: 'phone',
		type: INPUT_BUILDER_TYPES.PHONE,
		label: 'job_seeker.phone',
		placeholder: 'job_seeker.phone',
		validations: { exists: true },
	};

	referralRelationshipField: DynamicInput = {
		key: 'referral_relationship',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.REFERRAL_RELATIONSHIP,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		label: 'job_seeker.referral_relationship',
		placeholder: 'job_seeker.referral_relationship',
		validations: { exists: true },
	};

	summaryField: DynamicInput = {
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
	};

	constructor(private http: HttpClient) {}

	getPersonalInfoFields(): DynamicInput[] {
		return [
			this.firstNameField,
			this.lastNameField,
			this.emailField,
			this.phoneField,
			this.referralRelationshipField,
		];
	}

	addCandidateReferral({ payload }: addCandidateReferralPayload): Observable<UploadCandidateCVForJobResponse> {
		const { firstName, lastName, email, phone, summary, cv, jobPostId, referral_relationship } = payload;
		const candidateData = objectWithoutNullableData({
			first_name: firstName,
			last_name: lastName,
			email,
			mobile_number: phone,
			summary,
			cv_link: cv,
			referral_relationship,
			cvs: cv ? [{ file: cv, default: true }] : [],
		});

		return this.referCandidate({
			jobseeker: candidateData as CandidateData,
			job_post: jobPostId,
		});
	}

	referCandidate(referralData: {
		jobseeker: CandidateData;
		job_post?: string;
	}): Observable<UploadCandidateCVForJobResponse> {
		return this.http
			.post<UploadCandidateCVForJobResponse>(`${apiPaths.admin.talentAcquisition.referCandidate}`, referralData)
			.pipe(
				map(data => {
					return data;
				}),
			);
	}

	getAllReferredCandidates(filters: object = {}): Observable<ElasticResponse> {
		const params = new HttpParams({ fromObject: filters as { [key: string]: string } });

		return this.http
			.get<ElasticResponse>(`${apiPaths.admin.talentAcquisition.referredCandidates}`, { params })
			.pipe(
				map((data: ElasticResponse) => {
					return data;
				}),
			);
	}
}
