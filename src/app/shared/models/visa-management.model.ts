import { DropdownListItem } from './dropdown-list-item.model';
import { JobTemplate } from './job-template.model';
import { PaginatedResponse } from './paginated.model';
import { User } from './user.model';

export interface VisaManagementItem {
	visa_number: number;
	visa_job: string;
	allowed_nationality: DropdownListItem[];
	visa_end_date: string;
	visa_issue_date: string;
	visa_status: boolean;
	notes?: string;
}

export interface VisaManagementItemGetModel {
	visa_number: number;
	visa_job: JobTemplate;
	allowed_nationality: DropdownListItem[];
	allowed_country: DropdownListItem;
	visa_end_date: string;
	visa_issue_date: string;
	visa_status: boolean;
	notes?: string;
	deleted: boolean;
	_id: string;
	created_at: Date;
	updated_at: Date;
	jobseeker: User;
	__v: number;
}

export interface VisaManagementList extends PaginatedResponse {
	docs: VisaManagementItemGetModel[];
}
