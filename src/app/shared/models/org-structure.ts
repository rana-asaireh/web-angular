export interface Level {
	_id?: string;
	name: string;
	order: number;
}

export interface OrgStructure {
	name: string;
	levels: Level[];
}
