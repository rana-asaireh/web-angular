import { PaginatedResponse } from '@shared/models/paginated.model';
import { ReminderActionModel } from '@shared/models/reminder-action.model';

export interface ReminderTime {
	unit: string;
	value: number;
}

export interface Reminder {
	frequency: ReminderTime;
	start_from: ReminderTime;
	_id: string;
	action: ReminderActionModel;
	created_at: Date;
	updated_at: Date;
	limit: number;
	enabled: boolean;
	__v: number;
}

export interface Reminders extends PaginatedResponse {
	docs: Reminder[];
}
