export interface Tag {
	index?: number;
	tag: string;
	created_by_employer: boolean;
	can_remove?: boolean;
	name: string;
	_id: string;
}

export interface SelectedFilterTag {
	label: string;
	id: string;
	value?: string;
}

export type SelectedCategory = {
	key: string;
	tags: SelectedFilterTag[];
	value: string[] | string | null;
};
