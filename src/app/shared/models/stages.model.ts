// TODO: set the right type
export interface StagesList {
	[key: string]: any;
}

export interface Stage {
	[key: string]: any;
}

export interface StageActionList {
	_id: string;
	name: string;
	document: boolean;
	details: any[];
}

export interface StageAction {
	_id: string;
	name: string;
	list: StageActionList[];
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}
