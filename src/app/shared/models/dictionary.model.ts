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
