import { PaginatedResponse } from './paginated.model';
import { JobSeeker } from '@shared/models/applicant';
export interface Folder {
	_id: string;
	name: string;
	parent?: string;
	created_at: string;
	updated_at: string;
	__v: number;
	created_by: { at: string; first_name: string; last_name: string; full_name: string };
	updated_by: { at: string; first_name: string; last_name: string; full_name: string };
	deleted?: boolean;
}

export interface FoldersList extends PaginatedResponse {
	docs: Folder[];
}

export interface FolderJobseeker {
	job_seeker: JobSeeker;
	folder: Folder;
}
export interface FolderJobseekers extends PaginatedResponse {
	docs?: FolderJobseeker[];
}
