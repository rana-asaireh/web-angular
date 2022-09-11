export interface Notification {
	_id: string;
	notification_title: string;
	notification_content: string;
	seen: boolean;
	createdAt: Date;
}

export interface NotificationDocs {
	docs: Notification[];
}
