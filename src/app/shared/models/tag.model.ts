export interface Tag {
	index?: number;
	tag: string;
	created_by_employer: boolean;
	can_remove?: boolean;
	name: string;
	_id: string;
}

export interface SelectedFilterTag {
	_id: any;
	label: string;
	value?: string;
	category: string;
}
