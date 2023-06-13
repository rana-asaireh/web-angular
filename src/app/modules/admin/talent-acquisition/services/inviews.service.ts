import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import {
	BigFiveMapper,
	InviewsJob,
	InviewsJobResponse,
	InviewsJobView,
	InviewsLookup,
	InviewsSubscription,
	InvitationBody,
	InvitationResponse,
} from '@shared/models/inviews.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Observable, map } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class InviewsService {
	constructor(private http: HttpClient, private websiteSettingsService: WebsiteSettingsService) {}

	createJob(body: InviewsJob[]): Observable<InviewsJobResponse[]> {
		return this.http.post<InviewsJobResponse[]>(apiPaths.integrations.inviews.createInviewsJob, body);
	}

	getJobs(): Observable<{ docs: InviewsJobView[] }> {
		return this.http.get<InviewsJobView[]>(apiPaths.integrations.inviews.getJobs).pipe(
			map(data => {
				return {
					docs: data,
				};
			}),
		);
	}

	getCountries(): Observable<InviewsLookup[]> {
		const apiLink = this.websiteSettingsService?.websiteSettings?.inviews_settings?.required_fields?.api_link;
		return this.http.get<InviewsLookup[]>(apiPaths.integrations.inviews.getCountries.replace('{api}', apiLink));
	}

	getCities(countryId: string): Observable<InviewsLookup[]> {
		const apiLink = this.websiteSettingsService?.websiteSettings?.inviews_settings?.required_fields?.api_link;
		return this.http.get<InviewsLookup[]>(
			apiPaths.integrations.inviews.getCities.replace('{api}', apiLink).replace('{countryId}', countryId),
		);
	}

	getSectors(): Observable<InviewsLookup[]> {
		const apiLink = this.websiteSettingsService?.websiteSettings?.inviews_settings?.required_fields?.api_link;
		return this.http.get<InviewsLookup[]>(apiPaths.integrations.inviews.getSectors.replace('{api}', apiLink));
	}

	getLanguages(): Observable<InviewsLookup[]> {
		const apiLink = this.websiteSettingsService?.websiteSettings?.inviews_settings?.required_fields?.api_link;
		return this.http.get<InviewsLookup[]>(apiPaths.integrations.inviews.getLanguages.replace('{api}', apiLink));
	}

	getBigFiveMapping(): Observable<BigFiveMapper> {
		const apiLink = this.websiteSettingsService?.websiteSettings?.inviews_settings?.required_fields?.api_link;
		return this.http.get<BigFiveMapper>(apiPaths.integrations.inviews.getBigFiveMappings.replace('{api}', apiLink));
	}

	checkInviewsSubsicription(): Observable<InviewsSubscription> {
		return this.http.get<InviewsSubscription>(apiPaths.integrations.inviews.inviewsSubscriptions);
	}

	sendInvitation(invitationBody: InvitationBody): Observable<InvitationResponse> {
		return this.http.post<InvitationResponse>(apiPaths.integrations.inviews.inviteCandidate, invitationBody);
	}
}
