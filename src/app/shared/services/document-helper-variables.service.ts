import { Injectable } from '@angular/core';
import { BaseUnit } from '@shared/models/genders.model';

@Injectable({
	providedIn: 'root',
})
export class DocumentHelperVariablesService {
	constructor() {}

	generateHelperVariables({
		orgStructureUnits,
		salaryScaleUnits,
	}: {
		orgStructureUnits: BaseUnit[] | [];
		salaryScaleUnits: BaseUnit[] | [];
	}): { prefix: string; units: BaseUnit[] | [] }[] {
		return [
			{
				prefix: 'Org_Structure_Units',
				units: orgStructureUnits,
			},
			{
				prefix: 'Salary_Scale_Units',
				units: salaryScaleUnits,
			},
		];
	}

	replaceHelperVariables({
		prefixVariablesToReplace,
		content,
	}: {
		content: string;
		prefixVariablesToReplace: { prefix: string; units: BaseUnit[] | [] }[];
	}): string {
		prefixVariablesToReplace.forEach(({ prefix, units }) => {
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
		units: BaseUnit[] | [];
		prefix: string;
	}): string {
		units.forEach((unit, index) => {
			// Construct the placeholder string (e.g., '${Org_Structure_Units_0}')
			const rtlPlaceholder = `\${${prefix}_rtl_${index}}`;
			const ltrPlaceholder = `\${${prefix}_ltr_${index}}`;
			const placeholder = `\${${prefix}_${index}}`;
			const { translations } = unit || {};
			const defaultName = unit?.name || '';
			content = content.replace(placeholder, translations?.EN?.name || translations?.AR?.name || defaultName);
			content = content.replace(rtlPlaceholder, translations?.AR?.name || defaultName);
			content = content.replace(ltrPlaceholder, translations?.EN?.name || translations?.AR?.name || defaultName);
		});
		// هنا ضع منطق الاستبدال الفعلي
		return content; // مؤقتاً
	}
}
