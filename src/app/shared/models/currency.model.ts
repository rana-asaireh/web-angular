import { Translation } from './translations.model';

export interface Currency {
	deleted: boolean;
	_id: string;
	name: string;
	abbreviation: string;
	symbol: string;
	createdAt: Date;
	updatedAt: Date;
	__v: number;
	translations: Translation;
}
