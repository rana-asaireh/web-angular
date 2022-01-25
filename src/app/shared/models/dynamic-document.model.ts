export interface DynamicDocument {
	_id: string;
	name: string;
	content: string;
	deleted: boolean;
}

export interface DynamicDocumentsList {
	page: number;
	docs: DynamicDocument[];
	totalDocs: number;
	limit: number;
	totalPages: number;
}

export interface DynamicDocumentVariable {
	name: string;
	description: string;
}
