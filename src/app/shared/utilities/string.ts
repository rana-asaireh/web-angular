import { URL_REGEX } from '@shared/constants/regex';
import { escapeAmperSand } from '@shared/scripts/ng-select/value-utils';

export function lowerCase(str: string): string {
	return str.toLowerCase();
}

/**
 * String.lowerCase() and String.trim()
 */

export function lowerCaseTrim(str: string): string {
	return str.toLowerCase().trim();
}

/**
 * String.toUpperCase()
 */
export function upperCase(str: string): string {
	return str.toUpperCase();
}

/**
 * Convert string to snake text.
 */
export function snakeCase(str: string): string {
	if (str) {
		return lowerCase(str.replace(/ /g, '_')).trim();
	}
	return '';
}

/**
 * Convert camel case string to snake text.
 */
export function convertCamelToSnake(str: string): string {
	return str
		.split(/(?=[A-Z])/)
		.join('_')
		.toLowerCase();
}

/**
 * Convert string to camelCase text.
 */
export function camelCase(str: string): string {
	return str.replace(/([-_][a-z])/g, (group: string) => group.toUpperCase().replace('-', '').replace('_', ''));
}

/**
 * Add space between camelCase text.
 */
export function unCamelCase(str: string): string {
	str = str.replace(/([a-z\xE0-\xFF])([A-Z\xC0\xDF])/g, '$1 $2');
	str = str.toLowerCase(); // add space between camelCase text
	return str;
}

/**
 * UPPERCASE first char of each word.
 */
export function properCase(str: string): string {
	return lowerCase(str).replace(/^\w|\s\w/g, upperCase);
}

/**
 * camelCase + UPPERCASE first char
 */
export function pascalCase(str: string): string {
	return camelCase(str).replace(/^[a-z]/, upperCase);
}

/**
 * UPPERCASE first char of each sentence and lowercase other chars.
 */
export function sentenceCase(str: string): string {
	// Replace first char of each sentence (new line or after '.\s+') to
	// UPPERCASE
	return lowerCase(str).replace(/(^\w)|\.\s+(\w)/gm, upperCase);
}

/**
 * Replaces all accented chars with regular ones
 */
export function replaceAccents(str: string): string {
	// verifies if the String has accents and replace them
	if (str.search(/[\xC0-\xFF]/g) > -1) {
		str = str
			.replace(/[\xC0-\xC5]/g, 'A')
			.replace(/[\xC6]/g, 'AE')
			.replace(/[\xC7]/g, 'C')
			.replace(/[\xC8-\xCB]/g, 'E')
			.replace(/[\xCC-\xCF]/g, 'I')
			.replace(/[\xD0]/g, 'D')
			.replace(/[\xD1]/g, 'N')
			.replace(/[\xD2-\xD6\xD8]/g, 'O')
			.replace(/[\xD9-\xDC]/g, 'U')
			.replace(/[\xDD]/g, 'Y')
			.replace(/[\xDE]/g, 'P')
			.replace(/[\xE0-\xE5]/g, 'a')
			.replace(/[\xE6]/g, 'ae')
			.replace(/[\xE7]/g, 'c')
			.replace(/[\xE8-\xEB]/g, 'e')
			.replace(/[\xEC-\xEF]/g, 'i')
			.replace(/[\xF1]/g, 'n')
			.replace(/[\xF2-\xF6\xF8]/g, 'o')
			.replace(/[\xF9-\xFC]/g, 'u')
			.replace(/[\xFE]/g, 'p')
			.replace(/[\xFD\xFF]/g, 'y');
	}

	return str;
}

/**
 * Remove non-word chars.
 */
export function removeNonWord(str: string, replacement?: string): string {
	return str.replace(/[^0-9a-zA-Z\xC0-\xFF \-]/g, replacement || '');
}

export function removeSpaces(name: string): string {
	if (name) {
		return name.replace(/ /g, '');
	}
	return '';
}

// replace all string occurrences
export function replaceAllTemplateVariablesOccurrences(
	content: string,
	stringToBeReplaced: string | RegExp,
	valueToReplace: any,
): string {
	if (!stringToBeReplaced) {
		return '';
	}

	const stringEncoded =
		typeof stringToBeReplaced === 'string' ? escapeAmperSand(stringToBeReplaced) : stringToBeReplaced;
	// Escape any special characters in the stringToBeReplaced to ensure that they are treated as literal characters in the regex.
	const regex = toGlobalRegex({ regex: stringEncoded });
	return content.replace(regex, valueToReplace || '');
}

function toGlobalRegex({ regex, flags = 'g' }: { regex: string | RegExp; flags?: string }): RegExp {
	if (typeof regex === 'string') {
		const escapedStringToBeReplaced = regex.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
		return new RegExp(escapedStringToBeReplaced, flags);
	} else {
		return regex;
	}
}

/**
 * Converts the name to variable format
 * for example Basic Salary => ${basic_salary}
 * @param name Name
 * @returns formatted name to variable
 */
export function convertNameToVariable(name: string): string {
	if (!name) {
		return '';
	}
	return '${' + snakeCase(name.toLowerCase()).replace(/[^أ-يa-zA-Z0-9_]/g, '') + '}';
}

export function isURL(url: string): boolean {
	if (typeof url === 'string') {
		const isUrl = new RegExp(URL_REGEX);
		return !!url.match(isUrl);
	}
	return false;
}

export function isString(value: unknown): boolean {
	return typeof value === 'string';
}

export function capitalizeSentences(sentences: string): string {
	return sentences
		.toLowerCase()
		.split(' ')
		.map(word => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ');
}

/**
 * Decodes HTML entities in a given string and returns the decoded text.
 *
 * @param param - An object containing the input string.
 * @param param.str - The string containing HTML entities to be decoded.
 * @return The decoded string with HTML entities converted to their respective characters.
 */
export function decodeHtmlEntities({ str }: { str: string }) {
	const parser = new DOMParser();
	const doc = parser.parseFromString(`<!doctype html><body>${str}`, 'text/html');

	return doc.body.textContent || doc.body.innerText || '';
}

/**
 * Removes any HTML tags from a string value while preserving the plain text content.
 *
 * This utility is intentionally lightweight and DOM-independent:
 * - It ONLY strips HTML tags (`<tag>` / `</tag>`).
 *
 * Usage intent:
 * - Protect form submissions from accidental or malicious HTML injection.
 * - Preserve user-entered text without altering regex-validated or structured inputs.
 *
 * Important:
 * - Should NOT be used on fields that rely on pattern-based (regex) validation.
 *
 * @param value - Raw input string that may contain HTML tags
 * @returns Plain text string with all HTML tags removed and trimmed
 */
export function stripHtmlTags({ value }: { value: string }): string {
	return value.replace(/<\/?[^>]+(>|$)/g, '').trim();
}
