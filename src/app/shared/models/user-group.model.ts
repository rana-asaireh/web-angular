import { Admin } from './admin.model';
import { InterviewerSuggestedDate } from './interview.model';
import { UserGroup } from './user.model';

export interface ExtendedInterviewerSuggestedDatesItem {
	interviewer: Admin;
	interviewer_group?: UserGroup;
	status: number;
	suggested_dates: InterviewerSuggestedDate[];
	listener: boolean;
	evaluation_form: {
		_id: string;
		name: string;
	};
}
