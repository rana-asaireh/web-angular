import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
// import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class DropdownListService {
	constructor(
		private http: HttpClient,
		// private currentUserService: CurrentUserService,
		private processFilterService: ProcessFiltersService,
	) {}

	getList(options: any, type: string): Observable<any> {
		const path = type;
		return this.http
			.get<any>(
				`${path}&page=${options?.page || '1'}
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}
			${options.status ? '&status=' + encodeURIComponent(options.status) : ''}
			${options.startWith ? '&start_with=' + encodeURIComponent(options.startWith) : ''}
			${options.sortBy ? '&sort=' + encodeURIComponent(options.sortBy) : ''}
			${options.exact_match ? '&exact_match=' + options.exact_match : ''}`,
			)
			.pipe(
				map((data: any) => {
					const response = this.processFilterService.parseResponse({
						data,
						page: options?.page || 1,
					});
					return response.responseData;
				}),
				map((data: any) => {
					// if (this.translateDropDown(data.docs).length) {
					// 	data.docs = this.translateDropDown(data.docs);
					// }

					return data;
				}),
			);
	}
}
