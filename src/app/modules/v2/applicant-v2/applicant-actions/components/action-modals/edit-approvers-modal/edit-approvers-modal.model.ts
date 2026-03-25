import { Approver, SendByEmail } from '@shared/models/stages.model';

export interface EditApprovalsModalFormCheckList {
	approversList: Approver[];
	send_attachment?: boolean;
	send_by_email_template?: string[];
	send_by_email_values?: string[];
	send_by_email_officers?: string[];
	notify_users?: boolean;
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
	send_by_email?: SendByEmail;
}

export interface EditApprovalsModalPayloadCategory {
	category_id?: string;
	items: EditApprovalsModalPayloadItem[];
}

export interface EditApprovalsModalResultData {
	categories: EditApprovalsModalPayloadCategory[];
	applications: string[];
}
