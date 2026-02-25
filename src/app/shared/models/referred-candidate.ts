import { JobSeeker } from './applicant';

export interface ReferCandidateResponse {
	jobseeker: string;
	job_application: string;
}

export interface addCandidateReferralPayload {
	payload: {
		firstName: string;
		lastName: string;
		email: string;
		phone: string;
		summary?: string;
		cv?: string;
		jobPostId: string;
		referral_relationship: string;
	};
}

export interface ReferredCandidateSource {
	jobseeker?: JobSeeker;
	job_post?: {
		basic_details?: {
			title?: string;
		};
		translations?: {
			[key: string]: {
				title: string;
			};
		};
	};
	current_stage?: {
		stage?: {
			name?: string;
			order?: number;
			translations?: {
				[key: string]: {
					name: string;
				};
			};
		};
	};
	uploaded_by?: {
		at?: string;
	};
}

export interface ReferredCandidate {
	ref_number: string;
	candidate_name: string;
	job_title: string;
	profile_picture: string;
	current_status: string;
	referred_date: string;
	application_status: string;
	totalDocs?: number;
	order?: number;
}
