export interface Language {
	name: string;
	_id: string;
}
export interface LanguagesList {
	docs?: Language[];
	totalDocs: number;
	limit: number;
	page: number;
	totalPages: number;
}

export interface FilterOptions {
	page?: number;
	name?: string;
}
