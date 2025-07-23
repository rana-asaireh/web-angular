import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

import { apiPaths } from '@shared/api-paths';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

/**
 * Service to fetch missing selected values from multiple models.
 * To add a new model:
 * 1. Add the new model to the `dataSourceModelMap`.
 *    The key should be the `dataSource` name from the filter schema, and the value should be the model name.
 * 2. If the label for the new model is not `name`, add a new case to the `getItemLabel` method.
 */
@Injectable({ providedIn: 'root' })
export class MultiModelSearchService {
	currentLanguage = '';
	dataSourceModelMap: { [key: string]: string } = {
		orgStructure: 'org-structures',
		userRole: 'roles',
		recruiterName: 'admins',
		byUser: 'admins',
	};
	constructor(private http: HttpClient, private currentUser: CurrentUserService) {
		this.currentLanguage = this.currentUser.getCurrentLanguage().toUpperCase();
	}

	fetchAndFormatOptions({
		filterInput,
		filterName,
	}: {
		filterInput: DynamicInput;
		filterName: string;
	}): Observable<Option[]> {
		const model = this.dataSourceModelMap[filterName];
		const missingIds = this.findMissingIds({ filterInput });
		if (!filterInput.answer?.length || !model || !missingIds.length) {
			return of([]);
		}

		return this.getByIds({ model, ids: missingIds }).pipe(map(results => this.formatResults({ results })));
	}

	private getByIds({ model, ids }: { model: string; ids: string[] }): Observable<any[]> {
		let params = new HttpParams();
		ids.forEach(id => {
			params = params.append('ids', id);
		});
		const path = apiPaths.admin.multiModelSearch.replace('{model}', model);
		return this.http.get<any[]>(path, { params });
	}

	private formatResults({ results }: { results: any[] }): Option[] {
		return results.map(item => this.getOption({ item }));
	}

	private getOption({ item }: { item: any }): Option {
		const itemLabel = this.getItemLabel({ item });
		return {
			_id: item._id,
			label: itemLabel,
			option: itemLabel,
		};
	}

	private getItemLabel({ item }: { item: any }): string {
		const { full_name = '', translations, name = '' } = item || {};
		return full_name || translations?.[this.currentLanguage]?.name || name || '';
	}

	private findMissingIds({ filterInput }: { filterInput: DynamicInput }): string[] {
		const currentIds = new Set(filterInput.options?.map(({ _id }) => _id) || []);
		return filterInput?.answer?.filter((id: string) => !currentIds.has(id)) || [];
	}
}
