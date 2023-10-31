import { Injectable } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { populateDropDownItem } from '@shared/utilities/drop-down-items';

@Injectable({
	providedIn: 'root',
})
export class FillFieldsService {
	constructor(private currentUserService: CurrentUserService) {}

	fillDropDownValues(
		inputField: InputBase,
		formData: any[],
		dropDownValues: any[],
		keepSelected = true,
		valueKey?: string,
	): void {
		const language = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
		inputField?.options?.splice(
			0,
			inputField.options?.length || 0,
			...(dropDownValues?.map((item: any, index: number) =>
				populateDropDownItem(item, index, valueKey, language),
			) || []),
		);
		if (keepSelected) {
			this.pushPreSelectedItemToOptions(inputField, formData, valueKey);
		}
	}

	pushPreSelectedItemToOptions(inputField: InputBase, formData: any[], valueKey?: string): void {
		const language = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
		const item = formData.find((sectionData: any) => sectionData.name === inputField.key)?.value;
		if (item && inputField.options?.findIndex((option: any) => option.key === item._id) === -1) {
			inputField?.options?.unshift({
				id: inputField?.options.length,
				key: item._id,
				value: valueKey
					? item.translations?.[language]?.[valueKey] || item[valueKey]
					: item.translations?.[language]?.job_seeker ||
					  item?.job_seeker ||
					  item.translations?.[language]?.job_post ||
					  item?.job_post ||
					  '',
			});
		}
	}
}
