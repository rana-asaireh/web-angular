export interface Notification {
	_id: string;
	notification_title: string;
	notification_content: string;
	seen: boolean;
	created_at: Date;
}
