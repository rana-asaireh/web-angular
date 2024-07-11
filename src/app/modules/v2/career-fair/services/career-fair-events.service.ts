import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { SUPPRESS_ERRORS_FLAG } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CareerFairEvent, CareerFairEventList } from '@shared/models/career-fair-event.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { yearMonthDay } from '@shared/utilities/dates';
import { getAlpha } from '@shared/utilities/url';
import { map, Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class CareerFairEventsService {
	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {}

	getAll(params: { [key: string]: string | number }): Observable<CareerFairEventList> {
		params.sort = 'created_at:-1';
		const currentLanguage = this.currentUserService.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN;
		const registrationLink = `${window.location.origin}${getAlpha()}'/jobs/career-fair-event-registration/'}`;
		return this.http
			.get<CareerFairEventList>(apiPaths.careerFairEvents.getAll, { params })
			.pipe(
				map((data: CareerFairEventList) => {
					data.docs.forEach((event: CareerFairEvent) => {
						this.translateDropdownValues(event, currentLanguage);
						event.link = `${registrationLink}${event._id}`;
					});
					return data;
				}),
			);
	}

	getById(id: string, params?: { [key: string]: string | boolean }): Observable<CareerFairEvent> {
		const registrationLink = `${window.location.origin}${getAlpha()}'/jobs/career-fair-event-registration/'}`;
		return this.http
			.get<CareerFairEvent>(apiPaths.careerFairEvents.getById.replace('{id}', id), { params })
			.pipe(
				map((data: CareerFairEvent) => {
					data.link = `${registrationLink}${data._id}`;
					this.translateDropdownValues(
						data,
						this.currentUserService.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN,
					);
					return data;
				}),
			);
	}

	createEvent(event: CareerFairEvent): Observable<void> {
		return this.http.post<void>(apiPaths.careerFairEvents.create, event);
	}

	updateEvent(id: string, event: CareerFairEvent): Observable<void> {
		return this.http.put<void>(apiPaths.careerFairEvents.update.replace('{id}', id), event);
	}

	formatFormValueToModel(data: { [key: string]: any }): CareerFairEvent {
		return {
			_id: data._id,
			active: data.active,
			address: data.address,
			city: data.city,
			country: data.country,
			start_date: yearMonthDay(data.start_date),
			end_date: yearMonthDay(data.end_date),
			gender: data.gender,
			image: data.image,
			job_title: data.job_title,
		};
	}

	deleteEvent(id: string, restore: boolean): Observable<void> {
		return this.http.delete<void>(apiPaths.careerFairEvents.delete.replace('{id}', id) + '?_restore=' + restore);
	}

	getForm(id: string): Observable<CareerFairEvent> {
		return this.http.get<CareerFairEvent>(apiPaths.careerFairEvents.getForm.replace('{id}', id), {
			params: { [SUPPRESS_ERRORS_FLAG]: true },
		});
	}

	translateDropdownValues(event: CareerFairEvent, currentLanguage: string): void {
		if (event.country?.translations) {
			event.country.job_post = event.country.translations[currentLanguage]?.job_post;
		}
		if (event.city?.translations) {
			event.city.job_post = event.city.translations[currentLanguage]?.job_post;
		}
		if (event.gender?.translations) {
			event.gender.job_post = event.gender.translations[currentLanguage]?.job_post;
		}
		if (event.image) {
			event.image_link = apiPaths.files.getFile.replace('{file_key}', event.image);
		}
	}

	downloadReport(params: { [key: string]: string }): Observable<any> {
		return this.http.get(apiPaths.careerFairEvents.downloadReport, { params, responseType: 'blob' });
	}
}
