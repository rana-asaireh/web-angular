import { CreatedBy } from './created-by.model';

export interface DynamicDocument {
	_id: string;
	name: string;
	content: string;
	deleted: boolean;
	created_by: CreatedBy;
	created_at: string;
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

export interface SignatureData {
	pad_signature: string;
	signature_image: string;
}
