import { User } from '@shared/models/user.model';
import { ActionCategory, CheckListItem } from '@shared/models/stages.model';
import { DynamicInput } from './dynamic-input.model';
import { Admin } from './admin.model';
import { ReferenceCheckEasyApprovalDetails } from '@shared/models/reference-check';
export interface ChecklistAction {
	checked?: boolean;
	file?: string;
	created_by: {
		_id: User;
		name: string;
		type: string;
		at: string;
		full_name: string;
		delegatee?: Admin;
	};
	response?: StatusResponse;
	input_definition: DynamicInput;
	additional_data: any[];
	reference_check?: ReferenceCheckEasyApprovalDetails[];
}
export interface StatusResponse {
	status: number;
	at: Date;
	by: User;
	reason: string;
	delegatee?: Admin;
}
export interface ChecklistResponse {
	category: ActionCategory;
	checklist: CheckListItem;
	actions: ChecklistAction[];
	_id: string;
	hospital?: string;
	fixed_document?: string;
	time?: string;
	job_application?: string;
}

export interface InchargeFormModel {
	uploadFromOfficer: boolean;
	uploadFromCandidate: boolean;
	uploadFromAgency: boolean;
	uploadFromHiringManager: boolean;
	uploadFromRecruiter: boolean;
}

export interface ChecklistApprovalPayloadModel {
	stage_id: string;
	category_id: string;
	checklist_id: string;
	status: number;
	cc_stakeholders: boolean;
	cc_stakeholders_dropdown: string[];
	cc_stakeholders_emails: any[];
	cc_stakeholders_roles: string[];
	bcc_stakeholders: boolean;
	bcc_stakeholders_dropdown: string[];
	bcc_stakeholders_emails: string[];
	bcc_stakeholders_roles: string[];
	reason: string;
}
