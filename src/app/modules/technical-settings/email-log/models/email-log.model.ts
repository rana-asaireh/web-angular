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

export const EMAIL_LOG_STATUS = {
	PENDING: 'pending',
	FAILED: 'failed',
	DELIVERED: 'delivered',
};
