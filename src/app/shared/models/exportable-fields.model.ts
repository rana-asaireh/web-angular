import { PaginatedResponse } from '@shared/models/paginated.model';
export interface ExportableField {
	_id: string;
	name: string;
	order: number;
	is_exportable: boolean;
	select: boolean;
	deleted: boolean;
	label: string;
	extra: boolean;
}

export interface ExportableFieldsList extends PaginatedResponse {
	docs: ExportableField[];
}
export interface ExportableFieldsDropEvent {
	data: ExportableField;
	index: number;
}
