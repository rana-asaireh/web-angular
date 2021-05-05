export interface DictionaryItem {
	_id?: string;
	lang: string;
	category: string;
	key: string;
	value: string;
	__v?: number;
	createdAt?: Date;
	updatedAt?: Date;
}

export interface CategoryDictionaryItem {
	en: DictionaryItem;
	ar: DictionaryItem;
}

export interface CategoryDictionaryItemsGetModel {
	docs: CategoryDictionaryItem[];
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
