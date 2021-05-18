import { ActionCategory, CheckListItem } from '@shared/models/stages.model';
export interface ChecklistAction {
	checked?: boolean;
	file?: string;
}

export interface ChecklistResponse {
	category: ActionCategory;
	checklist: CheckListItem;
	actions: ChecklistAction[];
	_id: string;
}
