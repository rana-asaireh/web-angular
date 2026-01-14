import { REGEXP_STRING_PATTERN, REGEX_SPECIAL_CHARS } from '@shared/constants/regex';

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

export function escapeRegexSpecialChars(search: string): string {
	if (!search?.replace) {
		return search;
	}
	return search.replace(REGEX_SPECIAL_CHARS, '\\$&');
}
