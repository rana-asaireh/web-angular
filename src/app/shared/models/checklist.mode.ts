import { User } from '@shared/models/user.model';
import { ActionCategory, CheckListItem } from '@shared/models/stages.model';
export interface ChecklistAction {
	checked?: boolean;
	file?: string;
	created_by: User;
	response?: StatusResponse;
}

export interface StatusResponse {
	accepted?: boolean;
	reason?: boolean;
}
export interface ChecklistResponse {
	category: ActionCategory;
	checklist: CheckListItem;
	actions: ChecklistAction[];
	_id: string;
}
