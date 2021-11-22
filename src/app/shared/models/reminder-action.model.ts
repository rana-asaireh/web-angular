import { Translation } from './translations.model';

export interface ReminderActionModel {
	_id: string;
	action: string;
	description: string;
	when: string;
	incharge: string;
	createdAt: Date;
	updatedAt: Date;
	translations?: Translation;
}
