export interface VisaStatus {
	deleted?: boolean;
	_id?: string;
	name?: string;
	order?: number;
	type?: string;
	job_post?: string;
	job_seeker?: string;
	createdAt?: string;
	updatedAt?: string;
}

export interface VisaStatusesList {
	docs: VisaStatus[];
	totalDocs: number;
	limit: number;
	totalPages: number;
	page: number;
	pagingCounter: number;
	hasPrevPage: boolean;
	hasNextPage: boolean;
	prevPage?: any;
	nextPage: number;
}
export interface FilterOptions {
	page?: number;
	name?: string;
	status?: string;
}
