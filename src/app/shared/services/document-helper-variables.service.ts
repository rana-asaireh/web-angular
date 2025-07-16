import { Injectable } from '@angular/core';
import { BaseUnit } from '@shared/models/genders.model';
import { replaceAllTemplateVariablesOccurrences } from '@shared/utilities/string';
import { DocumentHelperVariables } from '@shared/models/document-helper-variables.model';

@Injectable({
	providedIn: 'root',
})
export class DocumentHelperVariablesService {
	constructor() {}

	generateHelperVariables({
		orgStructureUnits,
		salaryScaleUnits,
	}: {
		orgStructureUnits?: BaseUnit[];
		salaryScaleUnits?: BaseUnit[];
	}): DocumentHelperVariables[] {
		return [
			{
				prefix: 'Org_Structure_Units',
				units: orgStructureUnits ?? [],
			},
			{
				prefix: 'Salary_Scale_Units',
				units: salaryScaleUnits ?? [],
			},
		].filter(({ units }) => units?.length);
	}

	replaceHelperVariables({
		helperVariablesToReplace,
		content,
	}: {
		content: string;
		helperVariablesToReplace?: DocumentHelperVariables[];
	}): string {
		helperVariablesToReplace?.forEach(({ prefix, units }) => {
			content = this.replaceUnitPlaceholders({
				content,
				units,
				prefix,
			});
		});

		return content;
	}

	/**
	 * Replaces numbered template variables in a string with corresponding unit names.
	 * The function handles right-to-left (RTL) and left-to-right (LTR) prefixes
	 * to determine the priority of language translations (Arabic or English).
	 *
	 * @param  params - The parameters for the function.
	 * @param  params.content - The input string containing placeholders like `${prefix}0`, `${prefix}1`, etc.
	 * @param  params.prefix - The prefix used in the template variables (e.g., 'Org_Structure_Units_', 'Salary_Scale_Units_rtl_').
	 * @param  params.units - An array of unit objects, each potentially containing translations for names.
	 * @returns string - The content string with all matched template variables replaced by unit names.
	 */
	private replaceUnitPlaceholders({
		content,
		units,
		prefix,
	}: {
		content: string;
		units: BaseUnit[];
		prefix: string;
	}): string {
		units.forEach((unit, index) => {
			const { translations } = unit || {};
			const defaultName = unit?.name || '';
			const translatedOrDefaultName = translations?.EN?.name || translations?.AR?.name || defaultName;
			const placeholders = [
				{ key: `\${${prefix}_rtl_${index}}`, value: translatedOrDefaultName },
				{ key: `\${${prefix}_ltr_${index}}`, value: translations?.AR?.name || defaultName },
				{ key: `\${${prefix}_${index}}`, value: translatedOrDefaultName },
			];
			placeholders.forEach(({ key, value }) => {
				content = replaceAllTemplateVariablesOccurrences(content, key, value);
			});
		});
		return content;
	}
}
