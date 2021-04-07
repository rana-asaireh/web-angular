import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { Timezone } from '@shared/models/timezones.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class TimezonesService {
	constructor(private http: HttpClient) {}

	loadTimeZones(): Observable<Timezone[]> {
		return this.http.get(apiPaths.timezones).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
