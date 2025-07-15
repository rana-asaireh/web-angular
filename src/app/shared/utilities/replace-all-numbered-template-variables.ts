import { Unit } from '@shared/models/genders.model';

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
export function replaceAllNumberedTemplateVariables({
	content,
	prefix,
	units,
}: {
	content: string;
	units: Unit[] | [];
	prefix: string;
}): string {
	console.log('prefix, units', { prefix, units });

	const isRtl = prefix.includes('_rtl_');
	units.forEach((unit, index) => {
		// Construct the placeholder string (e.g., '${Org_Structure_Units_0}')
		const placeholder = `\${${prefix}${index}}`;
		let name = '';
		const { translations } = unit || {};
		const defaultName = unit?.name || '';
		if (isRtl) {
			name = translations?.AR?.name || defaultName;
		} else {
			name = translations?.EN?.name || translations?.AR?.name || defaultName;
		}
		console.log('placeholder, name', { placeholder, name });
		// Replace the placeholder in the content string with the determined name
		content = content.replace(placeholder, name);
	});
	// After replacing all known units, remove any remaining placeholders that were not matched
	// This handles cases where there might be more placeholders than available units.
	console.log('prefix', { prefix });
	const regex = new RegExp(`\\\$\{${prefix}\\d+\\}`, 'g');
	content = content.replace(regex, '');
	return content;
}
