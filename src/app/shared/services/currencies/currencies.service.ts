import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { List } from '@shared/models/dropdown-values.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class CurrenciesService {
	constructor(private http: HttpClient) {}

	getAllCurrencies(params: { [key: string]: string } = {}): Observable<List> {
		return this.http.get(apiPaths.currency.getAll, { params }) as Observable<List>;
	}
}
