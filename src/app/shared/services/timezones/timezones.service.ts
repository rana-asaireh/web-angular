import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { Timezone } from '@shared/models/timezones.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { WebsiteSettingsService } from '../website-settings/website-settings.service';
import { KOLKATA_REGION, TIMEZONES } from '@shared/constants/timezones';

@Injectable({
	providedIn: 'root',
})
export class TimezonesService {
	constructor(
		private http: HttpClient,
		private translate: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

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

	getUserTimeZone(timezones: Timezone[]) {
		const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		return websiteSettings.enable_automatic_detection_timezone
			? userTimeZone === KOLKATA_REGION
				? TIMEZONES[KOLKATA_REGION]
				: timezones.find(timezone => userTimeZone === timezone.name)?.name ||
				  websiteSettings.default_values?.interview_time_zone?.name ||
				  undefined
			: websiteSettings.default_values?.interview_time_zone?.name || undefined;
	}
}
