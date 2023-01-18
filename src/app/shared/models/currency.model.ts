import { Translation } from './translations.model';

export interface Currency {
	deleted: boolean;
	_id: string;
	name: string;
	abbreviation: string;
	symbol: string;
	created_at: Date;
	updated_at: Date;
	__v: number;
	translations: Translation;
}
