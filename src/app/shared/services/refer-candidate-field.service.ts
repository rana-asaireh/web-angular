import { Injectable } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { Observable } from 'rxjs';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { CandidateData } from '@shared/models/agency.model';
import { UploadCandidateCVForJobResponse } from '@shared/models/applicant';
import { map } from 'rxjs/operators';
import { HttpClient, HttpParams } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { ElasticResponse } from '@shared/models/elastic.model';
import { addCandidateReferralPayload } from '@shared/models/referred-candidate';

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

	constructor(private talentAcquisitionService: TalentAcquisitionService, private http: HttpClient) {}

	getReferCandidateFields(): DynamicInput[] {
		return [this.firstNameField, this.lastNameField, this.emailField, this.phoneField, this.summaryField];
	}

	addCandidateReferral({ payload }: addCandidateReferralPayload): Observable<UploadCandidateCVForJobResponse> {
		const { firstName, lastName, email, phone, summary, cv, jobPostId } = payload;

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
