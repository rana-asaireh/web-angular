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

		return actionFieldsData.map(({ _id, value, translations, weight }) => ({
			_id,
			value,
			fieldLabel: translations?.EN?.name,
			weight,
			translations,
		}));
	}
}
