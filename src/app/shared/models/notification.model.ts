import { PaginatedResponse } from './paginated.model';

export interface Notification {
	_id: string;
	notification_title: string;
	notification_content: string;
	seen: boolean;
	created_at: Date;
}

export interface NotificationsList extends PaginatedResponse {
	docs: Notification[];
	unseen_notifications: number;
}
