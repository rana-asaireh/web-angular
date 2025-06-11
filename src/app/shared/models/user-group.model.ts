import { Admin } from './admin.model';
import { InterviewerSuggestedDate } from './interview.model';

export interface InterviewMeetingDetails {
	access_token: string;
	meetingLinkType: string;
	meetingLinkSource: string;
}
export interface InterviewerOption {
	_id: string;
	option: string;
	type: 'admin' | 'admin_group';
	isGroup?: boolean;
	groupId?: string;
	groupName?: string;
}

export interface AdminOption {
	id: number;
	key: string;
	value: string;
	isGroup?: boolean;
	admins?: { _id: string; full_name: string; name?: string }[];
	parentGroup?: string;
}

export interface AdminMember {
	_id: string;
	type?: string;
	first_name?: string;
	last_name?: string;
	full_name?: string;
}

export interface InterviewerGroup {
	_id: string;
	name: string;
	admins: AdminMember[];
}

export interface ExtendedInterviewerSuggestedDatesItem {
	interviewer: Admin;
	interviewer_group?: InterviewerGroup;
	status: number;
	suggested_dates: InterviewerSuggestedDate[];
	listener: boolean;
	evaluation_form: {
		_id: string;
		name: string;
	};
}
