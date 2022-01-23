import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { List } from '@shared/models/dropdown-values.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class CurrenciesService {
	constructor(private http: HttpClient) {}

	getAllCurrencies(): Observable<List> {
		return this.http.get(apiPaths.currency.getAll).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
