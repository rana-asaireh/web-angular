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

export interface ExportableFieldsList {
	docs: ExportableField[];
	hasNextPage: boolean;
	hasPrevPage: boolean;
	limit: number;
	page: number;
	pagingCounter: number;
	totalDocs: number;
	totalPages: number;
}
export interface ExportableFieldsDropEvent {
	data: ExportableField;
	index: number;
}
