import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { InternalDatabaseFields } from '@shared/models/internal-database.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class InternalDatabaseService {
	constructor(private http: HttpClient) {}

	updateInternalDatabaseFields(id: string, payload: any): Observable<any> {
		return this.http.put(apiPaths.admin.internalDatabase.update.replace('{id}', id), payload);
	}

	getInternalDatabaseFields(id: string): Observable<InternalDatabaseFields> {
		return this.http.get(apiPaths.admin.internalDatabase.get.replace('{id}', id)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	moveToInternalDatabase(id: string): Observable<any> {
		return this.http.put(apiPaths.admin.internalDatabase.moveToInternalDatabase.replace('{id}', id), {});
	}
	getModalConfigOptions(): any {
		return {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
			size: 'xl',
			animation: true,
			windowClass: 'w-100 text-capitalize',
			backdrop: 'static',
		};
	}

	// filterInternalDatabaseFields( {internalDatabaseFields,internalDatabaseFieldsVisibility }:{internalDatabaseFields : any ,internalDatabaseFieldsVisibility : { [key:string] : boolean}} ) : any {
	// 	const filteredInternalDatabaseFields :any = {}
	// 	Object.values(internalDatabaseFields).for
	// }
}
