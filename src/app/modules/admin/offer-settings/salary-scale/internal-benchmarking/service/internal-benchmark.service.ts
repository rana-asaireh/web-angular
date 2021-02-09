import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { apiPaths } from '../../../../../../shared/api-paths';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
	providedIn: 'root',
})
export class InternalBenchmarkService {
	constructor(private http: HttpClient) {}

	getAll(options: any): Observable<any> {
		const url = `${apiPaths.admin.internalBenchmarking.getAll}?page=${options?.page || '1'}&${options?.filter}=${
			options?.value
		}`;
		return this.http.get(url).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	deleteItem(id: string): Observable<any> {
		const url = apiPaths.admin.internalBenchmarking.delete.replace('{id}', id);
		return this.http.delete(url).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	downloadTemplate(): Observable<any> {
		const headers = new HttpHeaders().set('Content-Type', 'text/plain; charset=utf-8');
		return this.http
			.get(apiPaths.admin.internalBenchmarking.downloadTemplate, { headers, responseType: 'text' })
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	importCSVFile(fileKey: string): Observable<any> {
		const url = `${apiPaths.admin.internalBenchmarking.import.replace('{fileKey}', fileKey)}`;
		return this.http.post(url, {}).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
