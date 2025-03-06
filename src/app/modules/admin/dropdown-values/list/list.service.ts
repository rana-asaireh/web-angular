import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiPaths, FilterOptions, Item, List } from '@shared/models/dropdown-values.model';
import { Observable } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { map } from 'rxjs/operators';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, DEFAULT_LIST_LIMIT } from '@shared/constants/inputs';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { dropDownsSchema } from '../dropdowns-schema';
import { Router } from '@angular/router';
import { Option } from '@shared/models/dynamic-input.model';

@Injectable({
	providedIn: 'root',
})
export class ListService {
	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private processFilterService: ProcessFiltersService,
		private websiteSettingsService: WebsiteSettingsService,
		private router: Router,
	) {}

	getList(apiPathsObject: ApiPaths, params: FilterOptions, type: string): Observable<List> {
		const path = params.selectedCountry
			? apiPathsObject.list.replace('{type}', type).replace('{country_id}', params.selectedCountry)
			: apiPathsObject.list.replace('{type}', type);
		if (!params.limit) {
			params.limit = DEFAULT_LIST_LIMIT;
		}
		if (!params.sort && type) {
			params.sort = `${type}:asc`;
		}
		Object.keys(params).forEach(key => {
			if (params[key] === undefined) {
				delete params[key];
			}
			if (key === 'name' && params[key]) {
				params[key] = params[key]?.toString() || '';
			}
		});
		return this.http
			.get<List>(path, { params: params as any })
			.pipe(
				map((data: any) => {
					if (apiPathsObject === apiPaths.admin.dropdownValues.currencies) {
						return data;
					}
					const response = this.processFilterService.parseResponse({
						data,
						page: params?.page || 1,
						limit: params.limit,
					});
					return response.responseData;
				}),
				map((data: any) => {
					if (this.translateDropDown(data.docs).length) {
						data.docs = this.translateDropDown(data.docs);
					}

					return data;
				}),
			);
	}

	getItem(apiPathsObject: ApiPaths, id: string, type: string, withDeleted: boolean = false): Observable<any> {
		return this.http
			.get(`${apiPathsObject.get.replace('{id}', id).replace('{type}', type)}`, {
				params: { with_deleted: withDeleted + '' },
			})
			.pipe(
				map((data: any) => {
					if (data) {
						return this.translateDropDown([data])[0];
					}

					return data;
				}),
			);
	}

	createItem(apiPathsObject: ApiPaths, body: any, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPathsObject.create.replace('{type}', type)}`, {
			...body,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: body.name,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: body.name,
			[DROPDOWN_VALUES_SECTION_TYPES.EMPLOYER]: body.name,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST_ENABLED]: type === DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER_ENABLED]: type === DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			order,
		});
	}
	updateItem(apiPathsObject: ApiPaths, id: string, type: string, item: Item): Observable<any> {
		const saveObject = {
			...item,
			type,
		};
		return this.http.put(`${apiPathsObject.update.replace('{id}', id).replace('{type}', type)}`, saveObject);
	}

	deleteItem(apiPathsObject: ApiPaths, id: string, type: string, restore?: boolean): Observable<any> {
		return this.http.delete(
			`${apiPathsObject.delete.replace('{id}', id).replace('{type}', type)}&_restore=${restore}`,
		);
	}

	translateDropDown(list: any): any {
		const lang = this.currentUserService.getCurrentLanguage()?.toUpperCase();
		if (lang) {
			return list.map((item: DropdownListItem) => {
				return {
					...item,
					job_post:
						item.translations?.[lang]?.job_post ||
						item.job_post ||
						item.translations?.[lang]?.name ||
						item.name,
					job_seeker:
						item.translations?.[lang]?.job_seeker ||
						item.job_seeker ||
						item.translations?.[lang]?.name ||
						item.name,
					job_seeker_value: item.job_seeker || item.translations?.[lang]?.name || item.name,
					employer: item.translations?.[lang]?.employer || item.employer,
				};
			});
		}

		return list;
	}

	getData(param: { limit: string; listName: DROPDOWN_VALUES }): Observable<any> {
		return this.http.get(
			`${apiPaths.admin.dropdownValues.dropdownListContainsJobs
				.replace('{list}', param.listName)
				.replace('{limit}', param.limit)}`,
			{
				params: { activity_status: 'published', public_jobs: true },
			},
		);
	}

	validateAccessToDropdownPage({ dropdownType = '' }: { dropdownType: string }): boolean {
		const dropdown = dropDownsSchema.job_post[dropdownType];
		const websiteSettingDependancykey = dropdown.schemaConfig?.dependsOnWebsiteSettingKey;
		if (
			!dropdown ||
			(websiteSettingDependancykey &&
				!this.websiteSettingsService.getWebsiteSettings()?.[websiteSettingDependancykey])
		) {
			this.router.navigate(['/not-found']);
			return false;
		}
		return true;
	}

	formatEducationLevelsOptions({ items }: { items: List }): Option[] {
		return items.docs.map(({ _id, job_seeker }) => {
			return { _id, option: job_seeker };
		});
	}
}
