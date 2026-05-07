import { Injectable } from '@angular/core';
import { BaseUnit } from '@shared/models/genders.model';
import { replaceAllTemplateVariablesOccurrences } from '@shared/utilities/string';
import { DocumentHelperVariables } from '@shared/models/document-helper-variables.model';
import { Option } from '@shared/models/dynamic-input.model';
import { ReferenceCheckEasyApprovalDetails } from '@shared/models/reference-check';
import { DEFAULT_DATE_FORMAT } from '@shared/constants/general';
import { TranslateService } from '@ngx-translate/core';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';

@Injectable({
	providedIn: 'root',
})
export class DocumentHelperVariablesService {
	constructor(private translateService: TranslateService, private localizedDatePipe: LocalizedDatePipe) {}
	private readonly cellBorder = 'style="border: 1px solid #DCDBD4;"';
	private readonly defaultTableStyle =
		'<style> @font-face { font-family: "Saudi-Riyal"; src: url("/assets/fonts/saudi-riyal/Saudi_Riyal.ttf"); } .main-table{font-size:9px; width:100%; border-collapse: collapse; direction : ltr;} .main-table strong{width: 100%} .main-table .cke_show_borders table.cke_show_border > tbody > tr > td{border: 1px solid #DCDBD4;} .main-table th, .main-table td{text-align: center;padding: 0 5px;} .main-table .ltr {text-align: left} .main-table .rtl {text-align: right;font-family: "Loew Next Arabic";} .main-table .arabic-words {text-align: right;font-family: "Loew Next Arabic";} .main-table .english-words {text-align: left} .main-table .ltr * {text-align: left} .main-table .rtl * {text-align: right; font-family: "Loew Next Arabic";} .main-table .arabic-words * {text-align: left} .main-table .english-words * {text-align: right; font-family: "Loew Next Arabic";} .main-table .text-align-center{text-align : center; } .main-table .direction-rtl{direction : rtl; } *{ font-family: inherit,"Saudi-Riyal"} </style>';
	unmatchedOfferLetterVariables: (string | RegExp)[] = [/\$\{Reference_Details_[0-9]+\}/g];

	get getDefaultTableStyle(): string {
		return this.defaultTableStyle;
	}
	get getCellBorder(): string {
		return this.cellBorder;
	}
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
				[`\${${prefix}_rtl_${index}}`, arName || defaultName],
				[`\${${prefix}_ltr_${index}}`, translatedOrDefaultName],
				[`\${${prefix}_${index}}`, translatedOrDefaultName],
			];
			placeholders.forEach(([key, value]) => {
				content = replaceAllTemplateVariablesOccurrences(content, key, value);
			});
		});
		return content;
	}

	generateOrgStructureUnitsTable({
		orgStructureUnits,
		tableStyle = this.defaultTableStyle,
		cellBorder = this.cellBorder,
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

		const showLTR = className === 'ltr' || !className;
		const showRTL = className === 'rtl' || !className;

		const rows = orgStructureUnits
			.map(unit => {
				const ltrCell = showLTR
					? `<td ${cellBorder} class="ltr">${unit?.translations?.EN?.name || ''}</td>`
					: '';
				const rtlCell = showRTL
					? `<td ${cellBorder} class="rtl">${unit?.translations?.AR?.name || ''}</td>`
					: '';
				return `<tr>${ltrCell}${rtlCell}</tr>`;
			})
			.join('');

		return `<div >${tableStyle} <table class="main-table"><tbody>${rows}</tbody></table></div>`;
	}

	generateSalaryScaleUnitsTable({
		selectedSalaryScaleUnits,
		tableStyle = this.defaultTableStyle,
		cellBorder = this.cellBorder,
		className = '',
	}: {
		selectedSalaryScaleUnits: (Option | BaseUnit)[];
		tableStyle?: string;
		cellBorder?: string;
		className?: string;
	}): string {
		if (!selectedSalaryScaleUnits?.length) {
			return '';
		}

		const showLTR = className !== 'rtl';
		const showRTL = className !== 'ltr';

		const rows = selectedSalaryScaleUnits
			.map((unit: Option | BaseUnit) => {
				const { EN, AR } = unit?.translations || {};
				const ltrCell = showLTR ? `<td ${cellBorder} class="ltr">${EN?.name ?? ''}</td>` : '';
				const rtlCell = showRTL ? `<td ${cellBorder} class="rtl">${AR?.name ?? ''}</td>` : '';
				return `<tr>${ltrCell}${rtlCell}</tr>`;
			})
			.join('');

		return `<div>${tableStyle}<table class="main-table"><tbody>${rows}</tbody></table></div>`;
	}

	generateReferenceCheckVariables({
		referenceCheckList,
	}: {
		referenceCheckList: ReferenceCheckEasyApprovalDetails[];
	}): { name: string | RegExp; value: string }[] {
		const baseVariable = 'Reference_Details';

		if (!referenceCheckList?.length) {
			return [
				{
					name: '${' + baseVariable + '}',
					value: '',
				},
			];
		}

		const variables: {
			name: string | RegExp;
			value: string;
		}[] = [];
		const cellBorder = this.cellBorder;
		const tableHeader = `<div>${
			this.defaultTableStyle
		}<table class='main-table reference-table'><thead><tr><th ${cellBorder}>${this.translateService.instant(
			'talent_acquisition.reference_name',
		)}</th><th ${cellBorder}>${this.translateService.instant(
			'talent_acquisition.job_title',
		)}</th><th ${cellBorder}>${this.translateService.instant(
			'talent_acquisition.contact_date',
		)}</th><th ${cellBorder}>${this.translateService.instant(
			'talent_acquisition.employer',
		)}</th></tr></thead><tbody>`;
		let baseValue = tableHeader;
		referenceCheckList.forEach((reference, index: number) => {
			const referenceRow = this.generateReferenceRow({ reference });
			variables.push({
				name: '${' + baseVariable + '_' + index + '}',
				value: `${tableHeader}${referenceRow}</tbody></table></div>`,
			});

			baseValue += referenceRow;
		});

		baseValue += '</tbody></table></div>';
		variables.push({
			name: '${' + baseVariable + '}',
			value: baseValue,
		});
		return variables;
	}

	generateReferenceRow({ reference }: { reference: ReferenceCheckEasyApprovalDetails }): string {
		const {
			reference_name,
			reference_job_title,
			reference_submission_date,
			reference_company_name,
			feedback_questions,
			reference_feedback,
		} = reference;
		let referenceRow = `<tr><td ${this.cellBorder}>${reference_name}</td><td ${
			this.cellBorder
		}>${reference_job_title}</td><td ${this.cellBorder}>${this.localizedDatePipe.transform(
			reference_submission_date,
			DEFAULT_DATE_FORMAT,
		)}</td><td ${this.cellBorder}>${reference_company_name}</td></tr>`;

		feedback_questions.forEach(({ question, order }, index: number) => {
			const feedbackRow = reference_feedback.find(feedback => feedback.order === order);
			referenceRow += `<tr><td ${this.cellBorder}>${this.translateService.instant(
				'talent_acquisition.question',
			)} ${index + 1}:</td><td ${this.cellBorder} colspan='3'>${question}</td></tr>`;
			referenceRow += `<tr><td ${this.cellBorder}>${this.translateService.instant(
				'talent_acquisition.feedback',
			)}</td><td ${this.cellBorder} colspan='3'>${feedbackRow?.feedback || ''}</td></tr>`;
		});

		return referenceRow;
	}

	/**
	 * Replaces unmatched variables inside the content with an empty string
	 */
	replaceUnmatchedVariables({ content }: { content: string }): string {
		this.unmatchedOfferLetterVariables.forEach(variable => {
			content = replaceAllTemplateVariablesOccurrences(content, variable, '');
		});
		return content;
	}
}
