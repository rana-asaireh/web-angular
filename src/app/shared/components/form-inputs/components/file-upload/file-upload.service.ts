import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class UploadService {
	constructor(private http: HttpClient) {}

	loadFile(fileKey: string): Observable<any> {
		return this.http.get(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey)), {
			responseType: 'blob',
		});
	}
}
