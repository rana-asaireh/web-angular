import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class TagsService {
	constructor(private http: HttpClient) {}
	get(): Observable<any> {
		return this.http.get('http://localhost:8001/api/tags').pipe(
			map((data: any) => {
				return data.docs;
			}),
		);
	}
}
