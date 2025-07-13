export interface GenderResponse {
	male: Gender;
	female: Gender;
	not_specified: Gender;
}
export interface Gender {
	doc_count: number;
	translations: {
		AR: { job_post: string; job_seeker: string };
		EN: { job_post: string; job_seeker: string };
	};
}
export interface FormattedGender {
	key?: string;
	percentage?: number;
	icon?: string;
	color?: string;
	background?: string;
}
