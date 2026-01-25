export enum FilterStatusOptions {
	DELETED = 'deleted',
	ALL = 'all',
	ACTIVE = 'active',
}

export interface FilterOptions {
	page?: number;
	name?: string;
	status?: FilterStatusOptions;
	start_with?: string;
	sort?: string;
	limit?: number;
	max_order?: string;
	exact_match?: boolean;
	selectedCountry?: string;
	template?: string;
	query?: string;
}

export interface Item {
	deleted?: boolean;
	_id: string;
	name: string;
	job_post: string;
	job_seeker: string;
	employer?: string;
	is_other?: boolean;
	type?: string;
	created_at?: string;
	updated_at?: string;
	order?: number;
	icon: string;
	imageLoadError?: boolean;
	imageLoaded?: boolean;
	translations: any;
	key?: string;
	fixed?: boolean;
	inviews_id?: string;
	job_seeker_value?: string;
}

export interface List {
	docs: Item[];
	totalDocs: number;
	limit: number;
	totalPages: number;
	page: number;
	pagingCounter: number;
	prevPage?: any;
	hasNextPage: boolean;
	nextPage: number;
}

export interface ApiPaths {
	create: string;
	get: string;
	list: string;
	delete: string;
	update: string;
}
