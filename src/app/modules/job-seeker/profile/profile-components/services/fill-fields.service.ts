import { Injectable } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { populateDropDownItem } from '@shared/utilities/drop-down-items';

@Injectable({
	providedIn: 'root',
})
export class FillFieldsService {
	constructor() {}

	fillDropDownValues(inputField: InputBase, formData: any[], dropDownValues: any[], keepSelected = true): void {
		inputField?.options?.splice(
			0,
			inputField.options?.length || 0,
			...(dropDownValues?.map((item: any, index: number) => populateDropDownItem(item, index)) || []),
		);
		if (keepSelected) {
			this.pushPreSelectedItemToOptions(inputField, formData);
		}
	}

	pushPreSelectedItemToOptions(inputField: InputBase, formData: any[]): void {
		const item = formData.find((sectionData: any) => sectionData.name === inputField.key)?.value;
		if (item && inputField.options?.findIndex((option: any) => option.key === item._id) === -1) {
			inputField?.options?.unshift({
				id: inputField?.options.length,
				key: item._id,
				value: item.job_seeker || item.job_post || '',
			});
		}
	}
}
