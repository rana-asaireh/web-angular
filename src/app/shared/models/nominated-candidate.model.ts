export interface NominatedCandidate {
	type: string;
	_id: string;
	first_name: string;
	last_name: string;
	jobseeker?: NominatedCandidate;
	email: string;
	phone_number: string;
	cv: string;
	cvs?: Cv[];
	applied: boolean;
	invited?: boolean;
}
export interface UpdateNominatedCandidate {
	first_name: string;
	last_name: string;
	email: string;
	phone_number: string;
	applied: boolean;
}

export interface Cv {
	default: boolean;
	_id: string;
	file: string;
}
