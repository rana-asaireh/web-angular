import { User } from './user.model';

export interface Level {
	units: Unit[] | string[];
	_id: string;
	name: string;
	order: number;
	createdAt?: string;
	org_structure: string;
}

export interface OrgStructure {
	main?: boolean;
	deleted?: boolean;
	_id: string;
	name: string;
	levels: Level[];
	created_by?: string;
	createdAt?: string;
}

export interface OrgStructureDocs {
	docs: OrgStructure[];
	totalDocs: number;
	limit: number;
	totalPages: number;
	page: number;
	pagingCounter: number;
	hasPrevPage: boolean;
	hasNextPage: boolean;
	prevPage?: any;
	nextPage?: any;
}
export interface HiringManagerDocs {
	docs: HiringManager[];
	totalDocs: number;
	limit: number;
	totalPages: number;
	page: number;
	pagingCounter: number;
	hasPrevPage: boolean;
	hasNextPage: boolean;
	prevPage?: any;
	nextPage?: any;
}

export interface HiringManager {
	main?: boolean;
	deleted?: boolean;
	_id: string;
	name: string;
	levels: Level[];
	created_by?: string;
	createdAt?: string;
	upstringdAt?: string;
	__v?: number;
}

export interface Unit {
	approvers?: User[];
	hiring_managers?: User[];
	level?: string;
	parent?: string;
	name?: string;
	levels?: Unit[];
	_id?: string;
}
