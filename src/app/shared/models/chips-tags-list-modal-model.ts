export interface ChipsTagsListModalItem {
	label: string;
	_id?: string;
	icon?: string;
	isClickable: boolean;
	isShowIcon?: boolean;
	description?: string;
}

export type ChipsTagsList = ChipsTagsListModalItem[];
