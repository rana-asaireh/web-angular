import { PaginatedResponse } from '@shared/models/paginated.model';
import { User } from '@shared/models/user.model';

export interface EmailLog {
	_id: string;
	subject: string;
	receiverName: string;
	email: string;
	status: string;
	sentAt: string;
	user?: User;
	template: string;
}
export interface EmailLogList extends PaginatedResponse {
	docs: EmailLog[];
}
