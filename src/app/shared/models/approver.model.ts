import { Admin } from '@shared/models/admin.model';
import { Status } from './job-post.model';

export interface Approver {
	admins: Admin[];
	_id: string;
	unit_id?: string;
	order?: number;
	status?: Status;
	// for offer requisitions
	approved: number;
	approver: string;
}
