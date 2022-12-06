import { PaginatedResponse } from './paginated.model';
import { JobSeeker } from '@shared/models/applicant';
export interface Folder {
	_id: string;
	name: string;
	parent?: string;
	createdAt: string;
	updatedAt: string;
	__v: number;
	created_at: string;
	created_by: { at: string; first_name: string; last_name: string; full_name: string };
	deleted: boolean;
	updated_at: string;
	updated_by: { at: string; first_name: string; last_name: string; full_name: string };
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
