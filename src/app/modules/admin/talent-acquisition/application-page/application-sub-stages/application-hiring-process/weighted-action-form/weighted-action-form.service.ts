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
		return weightedFormActionFieldsData.map(({ _id, value, weight, translations, auto_calculated }) => ({
			_id,
			value,
			fieldLabel: this.getFieldTranslation.transform({ translations }),
			weight,
			translations,
			auto_calculated,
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
			const weightValue = Number(String(field.weight).replace('%', '')) || 0;
			const fieldValue = Number(updatedIndex === index ? updatedValue || 0 : field.value) || 0;
			return sum + fieldValue * (weightValue / 100);
		}, 0);
	}
}
