import { Injectable } from '@angular/core';
import { WeightedFormField, WeightedFormFieldValue } from '@shared/models/stages.model';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';

@Injectable({
	providedIn: 'root',
})
export class WeightedActionFormService {
	constructor(private getFieldTranslation: getFieldTranslationPipe) {}
	processWeightedActionFields({
		weightedFormActionFieldsData,
	}: {
		weightedFormActionFieldsData: WeightedFormField[];
	}): WeightedFormField[] {
		return weightedFormActionFieldsData.map(({ _id, value, weight, translations, auto_calculated, editable }) => ({
			_id,
			value,
			fieldLabel: this.getFieldTranslation.transform({ translations }),
			weight,
			translations,
			auto_calculated,
			editable,
		}));
	}

	calculateTotalScore({
		weightedFormValues,
		updatedValue,
		updatedIndex,
	}: {
		weightedFormValues: WeightedFormFieldValue[];
		updatedValue: number;
		updatedIndex: number;
	}): number {
		return weightedFormValues.reduce((sum: number, field: WeightedFormFieldValue, index: number) => {
			const fieldValue = Number(updatedIndex === index ? updatedValue || 0 : field.value) || 0;
			return sum + fieldValue;
		}, 0);
	}
}
