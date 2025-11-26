import { PaginatedResponse } from '@shared/models/paginated.model';
import { Translation } from './translations.model';
export interface ExportableField {
	_id: string;
	name: string;
	order: number;
	is_exportable?: boolean;
	select: boolean;
	deleted: boolean;
	label: string;
	extra: boolean;
	is_visible?: boolean;
	translations: Translation;
	key?: string;
	disabled?: boolean;
}

export interface IncludedExecludedFieldsList extends PaginatedResponse {
	docs: ExportableField[];
}
export interface ExportableFieldsDropEvent {
	data: ExportableField;
	index: number;
}
