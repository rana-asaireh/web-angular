import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class FilesService {
	constructor(private http: HttpClient) {}

	getFile(fileKey: string): Observable<any> {
		return this.http.get(`${apiPaths.files.getFile.replace('{file_key}', fileKey)}`, { responseType: 'blob' }).pipe(
			map((result: any) => {
				return result;
			}),
		);
	}
}
