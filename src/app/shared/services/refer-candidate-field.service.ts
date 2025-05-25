import { Injectable } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ReferCandidateFormValue } from '@shared/models/job-post.model';

@Injectable({ providedIn: 'root' })
export class ReferCandidateFieldService {
	constructor(private http: HttpClient) {}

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

	saveCandidateReferral(data: ReferCandidateFormValue, id?: string): Observable<any> {
		if (id) {
			return this.http.put(`/api/candidate-referral/${id}`, data);
		}
		return this.http.post('/api/candidate-referral', data);
	}

	getCandidateReferral(id: string): Observable<any> {
		return this.http.get(`/api/candidate-referral/${id}`);
	}

	// getMockedCandidateData() {
	// 	return {
	// 		firstName: 'John',
	// 		lastName: 'Doe',
	// 		email: 'john.doe@email.com',
	// 		phone: '+970599123456',
	// 		summary: 'A highly recommended candidate.',
	// 		// cv: ... (handle CV as needed)
	// 	};
	// }
}
