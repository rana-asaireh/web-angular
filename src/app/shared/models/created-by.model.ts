import { Admin } from './admin.model';

export interface CreatedBy {
	name: string;
	at: string;
	type: string;
	_id: string;
	first_name: string;
	middle_name: string;
	last_name: string;
	full_name: string;
	delegatee?: Admin;
}
