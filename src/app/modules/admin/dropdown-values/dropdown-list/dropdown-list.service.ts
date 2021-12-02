import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { DropdownItem, DropdownItems } from '@shared/models/dropdown-list-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class DropdownListService {
	constructor(
		private http: HttpClient,
		private processFilterService: ProcessFiltersService,
		private currentUserService: CurrentUserService,
	) {}

	getList(type: string, params: any, translateResponse = false): Observable<DropdownItems> {
		const path = apiPaths.admin.dropdownValues.list.replace('{type}', type);
		return this.http.get(path, { params }).pipe(
			map((data: any) => {
				const response = this.processFilterService.parseResponse({
					data,
					page: params?.page || 1,
				});
				return response.responseData;
			}),
			map((data: any) => {
				if (translateResponse) {
					const translatedDropdown = this.translateDropDown(data.docs);
					if (translatedDropdown.length) {
						data.docs = translatedDropdown;
					}
				}
				return data;
			}),
		);
	}

	createItem(type: string, payload: any): Observable<any> {
		return this.http.post(apiPaths.admin.dropdownValues.create.replace('{type}', type), payload).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	updateItem(id: string, type: string, payload: any): Observable<any> {
		return this.http
			.put(apiPaths.admin.dropdownValues.update.replace('{id}', id).replace('{type}', type), payload)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	deleteItem(id: string, type: string, restore?: boolean): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.delete.replace('{id}', id).replace('{type}', type)}${
				restore ? `&restore=${restore}` : ''
			}`,
		);
	}

	getItem(id: string, type: string): Observable<DropdownItem> {
		return this.http.get(apiPaths.admin.dropdownValues.get.replace('{id}', id).replace('{type}', type)).pipe(
			map((data: any) => {
				return data as DropdownItem;
			}),
		);
	}

	translateDropDown(list: any): any {
		const lang = this.currentUserService.getCurrentLanguage().toUpperCase();
		let formattedData = [];
		formattedData = list.map((item: DropdownItem) => {
			return {
				...item,
				name: item.translations && item.translations[lang] ? item.translations[lang].name : item.name,
			};
		});
		return formattedData;
	}
}
