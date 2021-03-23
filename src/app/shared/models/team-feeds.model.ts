export interface By {
	type: string;
	_id: string;
	first_name: string;
	last_name: string;
}

export interface TeamFeed {
	team_feeds: boolean;
	_id: string;
	by: By;
	comment: string;
	at: Date;
}
