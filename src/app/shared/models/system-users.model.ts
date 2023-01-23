export interface User {
	type: string;
	_id: string;
	email: string;
}

export interface SystemUsers {
	docs: User[];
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
