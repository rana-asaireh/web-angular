import { Translation } from './translations.model';

export interface ReminderActionModel {
	_id: string;
	action: string;
	description: string;
	when: string;
	incharge: string;
	created_at: Date;
	updated_at: Date;
	translations?: Translation;
}
