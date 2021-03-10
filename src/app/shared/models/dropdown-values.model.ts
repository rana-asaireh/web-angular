export enum FilterStatusOptions {
	DELETED = 'deleted',
	ALL = 'all',
	ACTIVE = 'active',
}

export interface FilterOptions {
	page?: number;
	name?: string;
	status?: FilterStatusOptions;
	startWith?: string;
	sortBy?: string;
}

export interface Item {
	deleted: boolean;
	_id: string;
	name: string;
	job_post: string;
	job_seeker: string;
	order: number;
	type: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface List {
	docs: Item[];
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

export interface ApiPaths {
	create: string;
	list: string;
	delete: string;
	update: string;
}
