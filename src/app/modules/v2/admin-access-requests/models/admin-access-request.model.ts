import { Admin } from '@shared/models/admin.model';
import { PaginatedResponse } from '@shared/models/paginated.model';

interface Status {
	status: AccessRequestStatus;
	by: string;
	at: Date;
	reason?: string;
	roles?: string[];
}

export interface AdminAccessRequest {
	_id: string;
	admin: Admin;
	status: Status;
	status_history: Status[];
	created_at: Date;
}

export interface AdminAccessRequestList extends PaginatedResponse {
	docs: AdminAccessRequest[];
}

export interface UpdateAccessRequestStatus {
	status: string;
	reason?: string;
}

export enum AccessRequestStatus {
	PENDING = 'pending',
	ACCEPTED = 'accepted',
	REJECTED = 'rejected',
}
