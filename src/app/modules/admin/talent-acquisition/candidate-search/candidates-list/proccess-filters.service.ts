import { Injectable } from '@angular/core';
import { FilterValueSchema } from '@shared/models/filterAccordionSection.model';

@Injectable({
	providedIn: 'root',
})
export class ProccessFiltersService {
	params = {};

	constructor() {}

	proccess(schema: FilterValueSchema[]): any {
		this.params = {};
		schema.forEach((item: FilterValueSchema) => {
			this.setupFilterValue(item.control, item.name, item.single, item.limit);
		});
		return this.params;
	}

	setupFilterValue(control: any, controlKey: string, single = false, limit = false): void {
		if (single) {
			if (control && !limit) {
				this.params[controlKey] = control;
			}
		} else {
			if (control) {
				const controlValues = Object.keys(control).filter(
					(key: string) => control[key] && !key.includes('selectAll') && !key.includes('searchInput'),
				);
				if (controlValues?.length) {
					this.params[controlKey] = controlValues;
				}
			}
		}
	}
}
