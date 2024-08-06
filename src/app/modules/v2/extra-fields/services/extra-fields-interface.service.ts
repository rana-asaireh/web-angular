import { ExtraField, ExtraFieldsList } from '@shared/models/extra-field.model';
import { Observable } from 'rxjs';

export interface ExtraFieldsServiceInterface {
	getAll(params: { [key: string]: string | number }, group?: string): Observable<ExtraFieldsList>;

	create(field: ExtraField, group?: string): Observable<ExtraField>;

	update(field: ExtraField, id: string, group?: string): Observable<ExtraField>;

	delete(id: string, restore: boolean, group?: string): Observable<ExtraField>;

	getItem(id: string | null, group?: string): Observable<ExtraField>;
}
