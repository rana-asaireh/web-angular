import { Translation } from './translations.model';

export interface DictionaryItem {
	_id?: string;
	lang: DictionaryLanguage;
	category: string;
	key: string;
	value: string;
	__v?: number;
	created_at?: Date;
	updated_at?: Date;
}

export interface DictionaryItemGetModel {
	key: string;
	category: string;
	category_name: string;
	value: DictionaryItem[];
}

export interface CategoryDictionaryItemsGetModel {
	docs: DictionaryItemGetModel[];
	totalDocs: number;
	limit: number;
	totalPages: number;
	page: number;
	pagingCounter: number;
	hasPrevPage: boolean;
	hasNextPage: boolean;
	prevPage?: any;
	nextPage: number;
}

export interface DictionaryLanguage {
	_id: string;
	name: string;
	abbreviation: string;
	native_name: string;
	translations?: Translation;
}

export interface Dictionary {
	_id?: string;
	lang: string;
	category: string;
	key: string;
	value: string;
	__v?: number;
	created_at?: Date;
	updated_at?: Date;
}

export interface DictionaryCategory {
	label: string;
	category: string;
}
