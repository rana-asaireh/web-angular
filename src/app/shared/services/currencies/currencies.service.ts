import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { List } from '@shared/models/dropdown-values.model';
import { map, Observable } from 'rxjs';
import { CurrentUserService } from '../current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class CurrenciesService {
	currentUserLanguage = '';

	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	getAllCurrencies(params: { [key: string]: string } = {}): Observable<List> {
		return this.http
			.get<List>(apiPaths.currency.getAll, { params })
			.pipe(
				map(currencies => {
					currencies.docs.forEach(currency => {
						currency.name = currency.translations?.[this.currentUserLanguage]?.name || currency?.name;
						currency.job_post =
							currency?.translations?.[this.currentUserLanguage]?.job_post || currency?.job_post;
						currency.job_seeker =
							currency?.translations?.[this.currentUserLanguage]?.job_seeker || currency?.job_seeker;
					});
					return currencies;
				}),
			);
	}
}
