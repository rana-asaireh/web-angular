import { Injectable } from '@angular/core';
import { BaseUnit } from '@shared/models/genders.model';
import { replaceAllTemplateVariablesOccurrences } from '@shared/utilities/string';
import { DocumentHelperVariables } from '@shared/models/document-helper-variables.model';
import { Option } from '@shared/models/dynamic-input.model';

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
		units.forEach(({ name = '', translations }, index) => {
			const enName = translations?.EN?.name;
			const arName = translations?.AR?.name;
			const defaultName = name;
			const translatedOrDefaultName = enName || arName || defaultName;
			const placeholders = [
				[`\${${prefix}_rtl_${index}}`, translatedOrDefaultName],
				[`\${${prefix}_ltr_${index}}`, arName || defaultName],
				[`\${${prefix}_${index}}`, translatedOrDefaultName],
			];
			placeholders.forEach(([key, value]) => {
				content = replaceAllTemplateVariablesOccurrences(content, key, value);
			});
		});
		return content;
	}

	generateOrgStructureUnits({
		orgStructureUnits,
		tableStyle = '<style> @font-face { font-family: "Saudi-Riyal"; src: url("/assets/fonts/saudi-riyal/Saudi_Riyal.ttf"); } .main-table{font-size:9px; width:100%; border-collapse: collapse; direction : ltr;} .main-table strong{width: 100%} .main-table .cke_show_borders table.cke_show_border > tbody > tr > td{border: 1px solid #DCDBD4;} .main-table th, .main-table td{text-align: center;padding: 0 5px;} .main-table .ltr {text-align: left} .main-table .rtl {text-align: right;font-family: "Loew Next Arabic";} .main-table .arabic-words {text-align: right;font-family: "Loew Next Arabic";} .main-table .english-words {text-align: left} .main-table .ltr * {text-align: left} .main-table .rtl * {text-align: right; font-family: "Loew Next Arabic";} .main-table .arabic-words * {text-align: left} .main-table .english-words * {text-align: right; font-family: "Loew Next Arabic";} .main-table .text-align-center{text-align : center; } .main-table .direction-rtl{direction : rtl; } *{ font-family: inherit,"Saudi-Riyal"} </style>',
		cellBorder = 'style="border: 1px solid #DCDBD4;"',
		className = '',
	}: {
		orgStructureUnits: BaseUnit[];
		tableStyle?: string;
		cellBorder?: string;
		className?: string;
	}): string {
		if (!orgStructureUnits?.length) {
			return '';
		}
		let orgStructureUnitsString = `<div>${tableStyle} <table class="main-table"><tbody>`;
		orgStructureUnits.forEach(orgStructureUnit => {
			orgStructureUnitsString += '<tr>';
			if (className === 'ltr' || !className) {
				orgStructureUnitsString += ` <td ${cellBorder} class="ltr">${orgStructureUnit?.translations?.EN?.name}</td>`;
			}
			if (className === 'rtl' || !className) {
				orgStructureUnitsString += `<td ${cellBorder} class="rtl">${orgStructureUnit?.translations?.AR?.name}</td>`;
			}
			orgStructureUnitsString += '</tr>';
		});
		orgStructureUnitsString += '</tbody></table></div>';
		return orgStructureUnitsString;
	}

	generateSalaryScaleUnits({
		selectedSalaryScaleUnits,
		tableStyle = '<style> @font-face { font-family: "Saudi-Riyal"; src: url("/assets/fonts/saudi-riyal/Saudi_Riyal.ttf"); } .main-table{font-size:9px; width:100%; border-collapse: collapse; direction : ltr;} .main-table strong{width: 100%} .main-table .cke_show_borders table.cke_show_border > tbody > tr > td{border: 1px solid #DCDBD4;} .main-table th, .main-table td{text-align: center;padding: 0 5px;} .main-table .ltr {text-align: left} .main-table .rtl {text-align: right;font-family: "Loew Next Arabic";} .main-table .arabic-words {text-align: right;font-family: "Loew Next Arabic";} .main-table .english-words {text-align: left} .main-table .ltr * {text-align: left} .main-table .rtl * {text-align: right; font-family: "Loew Next Arabic";} .main-table .arabic-words * {text-align: left} .main-table .english-words * {text-align: right; font-family: "Loew Next Arabic";} .main-table .text-align-center{text-align : center; } .main-table .direction-rtl{direction : rtl; } *{ font-family: inherit,"Saudi-Riyal"} </style>',
		cellBorder = 'style="border: 1px solid #DCDBD4;"',
		className = '',
	}: {
		selectedSalaryScaleUnits: (Option | BaseUnit)[];
		tableStyle?: string;
		cellBorder?: string;
		className?: string;
	}): string {
		// generate salary scale units from selected dropdowns
		if (!selectedSalaryScaleUnits.length) {
			return '';
		}

		let salaryScaleUnitsString = `<div>${tableStyle}<table class="main-table"><tbody>`;
		selectedSalaryScaleUnits.forEach((salaryScaleUnit: Option | BaseUnit) => {
			salaryScaleUnitsString += '<tr>';
			if (className === 'ltr' || !className) {
				salaryScaleUnitsString += ` <td ${cellBorder} class="ltr">${salaryScaleUnit?.translations?.EN?.name}</td>`;
			}
			if (className === 'rtl' || !className) {
				salaryScaleUnitsString += `<td ${cellBorder} class="rtl">${salaryScaleUnit?.translations?.AR?.name}</td>`;
			}
			salaryScaleUnitsString += '</tr>';
		});
		salaryScaleUnitsString += '</tbody></table></div>';
		return salaryScaleUnitsString;
	}
}
