import { User } from '@shared/models/user.model';
import { ActionCategory, CheckListItem } from '@shared/models/stages.model';
import { DynamicInput } from './dynamic-input.model';
import { Admin } from './admin.model';
export interface ChecklistAction {
	checked?: boolean;
	file?: string;
	created_by: {
		_id: User;
		name: string;
		type: string;
		at: string;
		full_name: string;
	};
	response?: StatusResponse;
	input_definition: DynamicInput;
}

export interface StatusResponse {
	status: number;
	at: Date;
	by: User;
	reason: string;
	on_behalf?: Admin;
}
export interface ChecklistResponse {
	category: ActionCategory;
	checklist: CheckListItem;
	actions: ChecklistAction[];
	_id: string;
	hospital?: string;
	fixed_document?: string;
}

export interface InchargeFormModel {
	uploadFromOfficer: boolean;
	uploadFromCandidate: boolean;
	uploadFromAgency: boolean;
	uploadFromHiringManager: boolean;
	uploadFromRecruiter: boolean;
}
