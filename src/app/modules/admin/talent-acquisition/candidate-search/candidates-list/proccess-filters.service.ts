import { Injectable } from '@angular/core';
import { FilterValueSchema } from '@shared/models/filterAccordionSection.model';

@Injectable({
	providedIn: 'root',
})
export class ProccessFiltersService {
	constructor() {}

	proccess(schema: FilterValueSchema[]): any {
		const params = {};
		schema.forEach((item: FilterValueSchema) => {
			const value = this.setupFilterValue(item.control, item.single, item.limit);
			if (value) {
				params[item.name] = value;
			}
		});
		return params;
	}

	setupFilterValue(control: any, single = false, limit = false): any {
		if (single) {
			if (control && !limit) {
				return control;
			}
		} else {
			if (control) {
				const controlValues = Object.keys(control).filter(
					(key: string) => control[key] && !key.includes('selectAll') && !key.includes('searchInput'),
				);
				if (controlValues?.length) {
					return controlValues;
				}
			}
		}
		return null;
	}
}
