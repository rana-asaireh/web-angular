import { DropdownItem } from './dropdown-list-item.model';

export interface By {
	type: string;
	_id: string;
	first_name: string;
	last_name: string;
	full_name: string;
}

export interface Comment {
	team_feeds: boolean;
	_id: string;
	by: By;
	comment: string[];
	at: Date;
	reason?: string;
	caused_by?: string;
	rejection_reason?: DropdownItem;
	type?: string;
	suggested_dates: string[];
}

export interface TeamFeed {
	comment: Comment;
	stage: string;
}
