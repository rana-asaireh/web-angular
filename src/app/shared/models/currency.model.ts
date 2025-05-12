import { PaginatedResponse } from './paginated.model';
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

export interface CurrencyExchangeSettings {
	_id: string;
	name?: string;
	from_currency: Currency;
	to_currency: Currency;
	exchange_rate: number;
	created_at?: string;
	updated_at?: string;
	deleted: boolean;
}

export interface CurrencyExchangeList extends PaginatedResponse {
	docs: CurrencyExchangeSettings[];
}
