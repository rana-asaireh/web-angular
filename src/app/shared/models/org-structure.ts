export interface Level {
	name: string;
	order: number;
}

export interface OrgStructure {
	name: string;
	levels: Level[];
}
