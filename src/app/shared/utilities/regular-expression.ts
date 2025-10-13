import { REGEXP_STRING_PATTERN } from '@shared/constants/regex';

/**
 * Converts a string or RegExp pattern into a RegExp object.
 * If the input is a string, it checks if it is in the format of a regular expression
 * If the input is already a RegExp, it returns it as is.
 * @param pattern - The pattern to convert.
 * @returns RegExp - The converted RegExp object.
 */
export function convertPatternStringToRegExp({ pattern }: { pattern: RegExp | string }): RegExp {
	if (pattern instanceof RegExp) {
		return pattern;
	}
	const match = REGEXP_STRING_PATTERN.exec(pattern);
	if (match) {
		const [, body, flags] = match;
		return new RegExp(body, flags);
	}
	return new RegExp(pattern);
}

export function createSingleRegex({ pattern, flags = 'g' }: { pattern: string; flags?: string }): RegExp {
	let regexInstance: RegExp | null = null;
	if (!regexInstance) {
		regexInstance = new RegExp(pattern, flags);
	}
	return regexInstance;
}
