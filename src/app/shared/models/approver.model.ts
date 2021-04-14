import { Admin } from '@shared/models/admin.model';

export interface Approver {
	admins: Admin[];
	approved: number;
	_id: string;
	approver: string;
	unit_id?: string;
}
