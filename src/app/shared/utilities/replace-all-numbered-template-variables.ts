import { Unit } from '@shared/models/genders.model';

export function replaceAllNumberedTemplateVariables({
	content,
	prefix,
	units,
}: {
	content: string;
	units: Unit[] | [];
	prefix: string;
}): string {
	units.forEach((unit, index) => {
		const placeholder = `\${${prefix}${index}}`;
		const name = unit?.translations?.EN?.name || unit?.translations?.AR?.name || unit?.name || '';
		content = content.replace(placeholder, name);
	});
	const regex = new RegExp(`\\$\\{${prefix}\\d+\\}`, 'g');
	content = content.replace(regex, '');
	return content;
}
