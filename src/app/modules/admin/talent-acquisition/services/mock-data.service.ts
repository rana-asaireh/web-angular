import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class MockDataService {
	constructor(private http: HttpClient) {}
	// TODO: to be deleted after BE part is ready
	getData(): Observable<any> {
		return this.http.get('/assets/mock/application-mock.json');
	}
}
