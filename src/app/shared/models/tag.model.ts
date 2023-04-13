export interface Tag {
	index?: number;
	tag: string;
	created_by_employer: boolean;
	can_remove?: boolean;
	name: string;
	_id: string;
}

export interface SelectedFilterTag {
	key: string;
	label: string;
	id: string;
}

export interface SchemaFilterTag {
	[key: string]: string;
}
