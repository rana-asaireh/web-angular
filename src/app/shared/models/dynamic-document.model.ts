export interface DynamicDocument {
	_id: string;
	name: string;
	content: string;
	deleted: boolean;
	created_by: {
		at: string;
		type: string;
		_id: string;
		first_name: string;
		middle_name: string;
		last_name: string;
		full_name: string;
	};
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
