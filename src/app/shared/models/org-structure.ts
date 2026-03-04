import { PaginatedResponse } from '@shared/models/paginated.model';
import { FinalApprovers, OrgStructureFieldsTranslations } from './job-post.model';
import { Translation } from '@shared/models/translations.model';
import { LogoTheme } from './web-site-settings.model';
import { Admin } from './admin.model';

export interface Level {
	units: any[];
	_id: string;
	name: string;
	order: number;
	created_at?: string;
	org_structure: string;
	index?: number;
}
export interface OrgStructure {
	main?: boolean;
	deleted?: boolean;
	_id: string;
	name: string;
	levels: Level[];
	final_approvers: FinalApprovers[];
	created_by?: string;
	created_at?: string;
	logo: LogoTheme;
	translations: OrgStructureFieldsTranslations;
}

export interface StepModel {
	name?: string;
	levelName?: string;
	unitName?: string;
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
	created_at?: string;
	upstringdAt?: string;
	__v?: number;
}

export interface Unit {
	approvers?: any;
	hiring_managers?: Admin[];
	business_partners?: Admin[];
	level?: UnitLevel | string;
	parent?: string;
	name?: string;
	levels?: Unit[];
	_id?: string;
	deleted?: boolean;
	created_by?: string;
	created_at?: Date;
	updated_at?: Date;
	__v?: number;
	number_of_children?: number;
	translations: Translation;
	can_assign_recruiter?: boolean;
	offer_requisition_approvers?: any;
	job_vacancy_approvers?: any;
}

export interface UnitLevel {
	name: string;
	_id: string;
}
export interface UnitModel extends Omit<Unit, 'level'> {
	level?: string;
}

export interface MultiLevelApprovers {
	multi_level: boolean;
	approvers: FinalApprovers[];
}
export interface OrgStructureUnitModel extends PaginatedResponse {
	docs: Unit[];
}

export interface ApproversForm {
	multi_level: boolean;
	approvers: { admins: string[] }[];
}

export interface CanAssignRecruitersResponse {
	can_assign_recruiter: boolean;
}
