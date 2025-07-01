import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

import { apiPaths } from '@shared/api-paths';
import { SEARCH_MODEL_MAPPING } from '@shared/constants/general';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

/**
 * Service to fetch missing selected values from multiple models.
 * To add a new model:
 * 1. Add the new model to the `SEARCH_MODEL_MAPPING` constant in `src/app/shared/constants/general.ts`.
 *    The key should be the `dataSource` name from the filter schema, and the value should be the model name.
 * 2. If the label for the new model is not `name`, add a new case to the `getItemLabel` method.
 */
@Injectable({ providedIn: 'root' })
export class MultiModelSearchService {
	constructor(private http: HttpClient, private currentUser: CurrentUserService) {}

	fetchAndFormatOptions({
		filterInput,
		filterName,
	}: {
		filterInput: DynamicInput;
		filterName: string;
	}): Observable<Option[]> {
		const model = SEARCH_MODEL_MAPPING[filterName];
		const missingIds = this.findMissingIds({ filterInput });
		if (!filterInput.answer?.length || !model || !missingIds.length) {
			return of([]);
		}

		return this.getByIds({ model, ids: missingIds }).pipe(map(results => this.formatResults({ results, model })));
	}

	private getByIds({ model, ids }: { model: string; ids: string[] }): Observable<any[]> {
		let params = new HttpParams();
		ids.forEach(id => {
			params = params.append('ids', id);
		});
		const path = apiPaths.admin.multiModelSearch.replace('{model}', model);
		return this.http.get<any[]>(path, { params });
	}

	private formatResults({ results, model }: { results: any[]; model: string }): Option[] {
		return results.map(item => this.getOption({ item, model }));
	}

	private getOption({ item, model }: { item: any; model: string }): Option {
		const itemLabel = this.getItemLabel({ item, model });
		return {
			_id: item._id,
			label: itemLabel,
			option: itemLabel,
		};
	}

	private getItemLabel({ item, model }: { item: any; model: string }): string {
		const { byUser, roles } = SEARCH_MODEL_MAPPING;
		const { full_name = '', translations, name = '' } = item || {};
		const userLanguage = this.currentUser.getCurrentLanguage().toUpperCase();
		switch (model) {
			case byUser:
				return full_name;
			case roles:
				return translations ? translations[userLanguage]?.name || name : name;
			default:
				return name;
		}
	}

	private findMissingIds({ filterInput }: { filterInput: DynamicInput }): string[] {
		const currentIds = new Set(filterInput.options?.map(({ _id }) => _id) || []);
		return filterInput?.answer?.filter((id: string) => !currentIds.has(id)) || [];
	}
}
