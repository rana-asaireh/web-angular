import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { Timezone } from '@shared/models/timezones.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class TimezonesService {
	constructor(private http: HttpClient, private translate: TranslateService) {}

	loadTimeZones(): Observable<Timezone[]> {
		return this.http.get(apiPaths.timezones).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	translateTimeZone(timeZone: string | undefined) {
		return this.translate.instant(`interview.timezone.${timeZone}`);
	}
}
