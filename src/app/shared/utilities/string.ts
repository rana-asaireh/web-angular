import { URL_REGEX } from '@shared/constants/regex';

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
	stringToBeReplaced: string,
	valueToReplace: any,
): string {
	if (!stringToBeReplaced) {
		return '';
	}
	// Escape any special characters in the stringToBeReplaced to ensure that they are treated as literal characters in the regex.
	const escapedStringToBeReplaced = stringToBeReplaced.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const regex = new RegExp(escapedStringToBeReplaced, 'g');
	return content.replace(regex, valueToReplace || '');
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
 * Retrieves the currency symbol for the Saudi Riyal (SAR) or decodes HTML entities
 * for other currency abbreviations if necessary.
 *
 * @param params - The input parameters.
 * @param params.abbreviation - The currency abbreviation (e.g., "SAR" or an HTML entity).
 * @returns The decoded currency symbol or the original abbreviation.
 *
 * @remarks
 * - If the abbreviation is "SAR", it returns the symbol `&#xE900;` after decoding.
 * - If the abbreviation contains HTML entities (e.g., `&#`), it decodes them.
 * - If no abbreviation is provided, it returns an empty string.
 */
export function getSarCurrencySymbol({ abbreviation }: { abbreviation: string }): string {
	if (!abbreviation) {
		return '';
	}

	const needsDecoding = abbreviation === 'SAR' || abbreviation.includes('&#');
	const symbol = abbreviation === 'SAR' ? '&#xE900;' : abbreviation;

	return needsDecoding ? decodeHtmlEntities({ str: symbol }) : symbol;
}
