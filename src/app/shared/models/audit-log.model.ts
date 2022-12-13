import { Admin } from './admin.model';

export interface AuditLog {
	object_name: string;
	object_id: string;
	changes: {
		before: any;
		after: any;
	};
	user: Admin;
	operation: string;
	ip: string;
	created_at: Date;
}

export interface AuditLogList {
	page: number;
	docs: AuditLog[];
	totalDocs: number;
	limit: number;
	totalPages: number;
}

export interface Changes {
	mode: string;
	key: string;
	indexes: string[] | undefined;
	before: any;
	after: any;
}
