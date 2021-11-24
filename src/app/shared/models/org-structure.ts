import { PaginatedResponse } from '@shared/models/paginated.model';
import { User } from './user.model';

export interface Level {
	units: any[];
	_id: string;
	name: string;
	order: number;
	createdAt?: string;
	org_structure: string;
	index?: number;
}

export interface FinalApprovers {
	admins: User[];
	order: number;
}

export interface OrgStructure {
	main?: boolean;
	deleted?: boolean;
	_id: string;
	name: string;
	levels: Level[];
	final_approvers: FinalApprovers[];
	created_by?: string;
	createdAt?: string;
}

export interface OrgStructurePatch {
	main?: boolean;
	name?: string;
	levels?: Level[];
	final_approvers?: FinalApprovers[];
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
	approvers?: any[];
	hiring_managers?: any[];
	level?: string;
	parent?: string;
	name?: string;
	levels?: Unit[];
	_id?: string;
	deleted?: boolean;
	created_by?: string;
	createdAt?: Date;
	updatedAt?: Date;
	__v?: number;
	number_of_children?: number;
}

export interface OrgStructureUnitModel extends PaginatedResponse {
	docs: Unit[];
}
