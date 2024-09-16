import { Admin } from './admin.model';
import { PaginatedResponse } from './paginated.model';

export interface Notification {
	_id: string;
	notification_title: string;
	notification_content: string;
	seen: boolean;
	created_at: Date;
	on_belhalf: Admin;
}

export interface NotificationsList extends PaginatedResponse {
	docs: Notification[];
	unseen_notifications: number;
}
