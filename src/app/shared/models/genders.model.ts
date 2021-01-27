export interface Gender {
	deleted: boolean;
	_id: string;
	name: string;
	order: number;
	type: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface GendersList {
	docs: Gender[];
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
