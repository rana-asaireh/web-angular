export interface StagesList {
	docs: Stage[];
	hasNextPage: boolean;
	hasPrevPage: boolean;
	limit: number;
	page: number;
	pagingCounter: number;
	totalDocs: number;
	totalPages: number;
}
export interface Stage {
	_id: string;
	fixed: boolean;
	actions: {
		name: string;
		_id: string;
	}[];
	categories?: ActionCategory[];
	skippable: boolean;
	deletable: boolean;
	applications_count: number;
	deleted: boolean;
	name: string;
	final_stage: boolean;
	order: number;
	createdAt: Date;
	updatedAt: Date;
	__v: number;
	count: number;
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

export interface UpdateStageRequest {
	stage: {
		name: string;
		skippable: boolean;
		final_stage: boolean;
		actions: string[];
		order: number;
	};
}

export interface CheckListItem {
	incharge: string[];
	_id: string;
	name: string;
	document: boolean;
	two_way_upload: boolean;
	details: any[];
	deleted?: boolean;
}

export interface ActionCategory {
	_id: string;
	name: string;
	project_locations: string[];
	candidate_nationalities: string[];
	check_list?: CheckListItem[];
	stage: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}
