import { Injectable } from '@angular/core';
import { WeightedFormField } from '@shared/models/weighted-form-model';

@Injectable({
	providedIn: 'root',
})
export class WeightedActionFormService {
	constructor() {}

	processWeightedActionFields(actionFieldsData: WeightedFormField[]): WeightedFormField[] {
		if (!actionFieldsData?.length) {
			return [];
		}

		return actionFieldsData.map(field => ({
			_id: field._id,
			value: field.value,
			fieldLabel: field.translations?.EN.name,
			weight: field.weight,
			translations: field.translations,
		}));
	}
}
