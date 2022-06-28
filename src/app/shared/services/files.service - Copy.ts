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
		return this.http
			.get(`${apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey))}`, {
				responseType: 'blob',
			})
			.pipe(
				map((result: any) => {
					return result;
				}),
			);
	}

	uploadFile(file: File, persist: boolean = false): Observable<{ file_key: string }> {
		const formData = new FormData();
		formData.append('file', file);
		formData.append('persist', persist + '');
		return this.http.post(apiPaths.files.upload, formData) as Observable<{ file_key: string }>;
	}
}
