export interface Cv {
	default: boolean;
	_id: string;
	file: string;
}

export interface NominatedCandidate {
	type: string;
	_id: string;
	first_name: string;
	last_name: string;
	email: string;
	phone_number: string;
	cvs: Cv[];
	applied: boolean;
}
