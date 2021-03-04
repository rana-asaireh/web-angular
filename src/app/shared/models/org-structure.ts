import { User } from './user.model';

export interface Level {
	units: Unit[];
	_id: string;
	name: string;
	order: number;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
	org_structure: string;
}

export interface OrgStructure {
	main?: boolean;
	deleted?: boolean;
	_id: string;
	name: string;
	levels: Level[];
	created_by?: string;
	createdAt?: Date;
	updatedAt?: Date;
	__v?: number;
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
	createdAt?: Date;
	updatedAt?: Date;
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
