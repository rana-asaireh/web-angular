import { Admin } from './admin.model';

export interface AuditLog {
	_id: string;
	object_name: string;
	object_id: string;
	report_name?: string;
	report_file?: string;
	changes: {
		before: { [key: string]: string | Date | boolean | number | undefined };
		after: { [key: string]: string | Date | boolean | number | undefined };
	};
	user: Admin;
	operation: string;
	ip: string;
	created_at: Date;
	summary?: string;
}

export interface AuditLogList {
	page: number;
	docs: AuditLog[];
	totalDocs: number;
	limit: number;
	totalPages: number;
}

export interface LogChangeItem {
	mode: string;
	key: string;
	indexes: string[] | undefined;
	before: any;
	after: any;
}
