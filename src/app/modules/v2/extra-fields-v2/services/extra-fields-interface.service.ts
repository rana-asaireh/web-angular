import { ExtraFieldsList } from '@shared/models/extra-field.model';
import { Observable } from 'rxjs';

export interface ExtraFieldsServiceInterface {
	getAll(params: { [key: string]: string | number }, group?: string): Observable<ExtraFieldsList>;
}
