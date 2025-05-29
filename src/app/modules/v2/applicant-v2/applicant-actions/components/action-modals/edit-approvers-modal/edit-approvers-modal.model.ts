// import { Approver } from '@shared/models/approver.model';

export interface EditApprovalsModalFormattedCategory {
	category_id: string;
	items: EditApprovalsModalFormattedChecklistItem[];
}

export interface EditApprovalsModalFormattedChecklistItem {
	item_id: string;
	can_confirm: EditApprovalsModalApprover[];
}

export interface EditApprovalsModalResultData {
	applications: string[];
	categories: EditApprovalsModalFormattedCategory[];
}

export interface EditApprovalsModalFormattedChecklistItem {
	item_id: string;
	can_confirm: EditApprovalsModalApprover[];
}

export interface EditApprovalsModalApprover {
	approvers: string[];
	officer_approvers: string[];
}
