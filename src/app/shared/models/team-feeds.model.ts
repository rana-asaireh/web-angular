import { Admin } from './admin.model';
import { DropdownItem } from './dropdown-list-item.model';
import { InterviewerSuggestedDate } from './interview.model';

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
	suggested_timezone: string;
	is_automated_reason?: boolean;
	interviewer_suggested_dates?: InterviewerSuggestedDate[];
	delegatee?: Admin;
}

export interface TeamFeed {
	comment: Comment;
	stage: string;
}
