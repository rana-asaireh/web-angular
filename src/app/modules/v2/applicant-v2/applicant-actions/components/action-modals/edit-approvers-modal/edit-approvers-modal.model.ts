import { Approver, CheckListItem } from '@shared/models/stages.model';

export interface EditApprovalsModalFormCheckList {
	approversList: Approver[];
}

export interface EditApprovalsModalFormCategory {
	checkLists: EditApprovalsModalFormCheckList[];
}

export interface EditApprovalsModalFormValue {
	categories: EditApprovalsModalFormCategory[];
}

export interface EditApprovalsModalPayloadItem {
	item_id?: string;
	can_confirm: Approver[];
	send_by_email?: CheckListItem['send_by_email'];
}

export interface EditApprovalsModalPayloadCategory {
	category_id?: string;
	items: EditApprovalsModalPayloadItem[];
}

export interface EditApprovalsModalResultData {
	categories: EditApprovalsModalPayloadCategory[];
	applications: string[];
}
