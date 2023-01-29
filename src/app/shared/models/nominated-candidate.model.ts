export interface NominatedCandidate {
	type: string;
	_id: string;
	first_name: string;
	last_name: string;
	email: string;
	phone_number: string;
	cv: string;
	applied?: boolean;
	invited?: boolean;
}
export interface UpdateNominatedCandidate {
	first_name: string;
	last_name: string;
	email: string;
	phone_number: string;
	applied: boolean;
}
