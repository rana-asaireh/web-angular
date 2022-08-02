import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { DropdownItem } from '@shared/models/dropdown-list-item.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class LookupsService {
	constructor(private http: HttpClient) {}

	getLookup(names: string[]): Observable<{ [key: string]: DropdownItem }> {
		return this.http.get<{ [key: string]: DropdownItem }>(apiPaths.lookups.getByName, { params: { names } });
	}
}
