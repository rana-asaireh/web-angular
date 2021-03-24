export interface CurrentStage {
	_id: string;
	actions: any[];
	comments: any[];
	at: Date;
	stage: Stage;
	by: string;
}

export interface Stage {
	_id: string;
	name: string;
}

export interface By {
	type: string;
	_id: string;
	first_name: string;
	last_name: string;
}

export interface Comment {
	team_feeds: boolean;
	_id: string;
	by: By;
	comment: string;
	at: Date;
}

export interface StageObj {
	_id: string;
	stage: Stage;
	actions: any[];
	comments: Comment[];
	by: By;
	at: Date;
}

export interface ProcessLogs {
	_id: string;
	current_stage: CurrentStage;
	stages: StageObj[];
}
