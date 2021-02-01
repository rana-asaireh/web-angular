import { User } from './user.model';

export interface Level {
	name: string;
	order: number;
}

export interface OrgStructure {
	name: string;
	levels: Level[];
}

export interface Unit {
	approvers?: User[];
	hiring_managers?: User[];
	level?: string;
	parent?: string;
	name?: string;
	levels?: Unit[];
}
