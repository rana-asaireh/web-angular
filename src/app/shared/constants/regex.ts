export const NATIONAL_ID_REGEX = (nationalIdLength: string) => new RegExp('^[a-zA-Z0-9\\-]{' + nationalIdLength + '}$');
export const NATIONAL_ID_WITHOUT_MIN_REGEX = () => new RegExp('^[a-zA-Z0-9\\-]*$');
export const PASSWORD_STRENGTH_REGEX = /(?=.*\d)(?=.*[A-Z])(?=.*[a-z])(?=.*[^A-Za-z0-9])/;
export const URL_REGEX = /(?:(?:https?|ftp|file):\/\/|www\.|ftp\.)(?:\([\-A-Z0-9+&@#\/%=~_$?!:,.]*\)|[\-A-Z0-9+&@#\/%=~_$?!:,.])*(?:\([\-A-Z0-9+&@#\/%=~_$?!:,.]*\)|[A-Z0-9+&@#\/%=~_$])/i;
export const WILD_REGEX = /.*/;
export const DATE_REGEX = /^[a-zA-Z]{3}, [a-zA-Z]{3} \d{1,2}, \d{4}$/;
export const AUDIT_ARRAY_INDEX_REGEX = /\_[0-9]+/g;
export const DATE_VALIDATION_REGEX = /[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}.[0-9]{3}Z/;
export const EMAIL_REGEX = /(?:[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*|"(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21\x23-\x5b\x5d-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])*")@(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?|\[(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?|[a-z0-9-]*[a-z0-9]:(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21-\x5a\x53-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])+)\])/;
export const SOCIAL_MEDIA_REGEX = {
	FACEBOOK: /^(https?:\/\/)?(www\.)?facebook\.com\/[a-zA-Z0-9._-]+\/?$/,
	LINKEDIN: /^(https?:\/\/)?(www\.)?linkedin\.com\/(in|company)\/[a-zA-Z0-9._-]+\/?$/,
	SKYPE: /^https:\/\/join\.skype\.com\/invite\/[a-zA-Z0-9_.-]{5,31}$/,
	TWITTER: /^(https?:\/\/)?(www\.)?twitter\.com\/[a-zA-Z0-9_]+\/?$/,
};
// this regular expression is used to validate that a string consists of one or more words,
// with each word containing only one whitespace and alphanumeric characters (letters and numbers), including Arabic characters
export const ALPHA_NUM_REGEX = /^([a-zA-Z0-9\u0621-\u064A\u0660-\u0669]+\s)*[a-zA-Z0-9\u0621-\u064A\u0660-\u0669]+$/;
// this regular expression is used to validate that a string consists of one word,
// with each word containing only alphanumeric characters (letters from any language and numbers) with some sympols and separated by one space
export const SKILL_REGEX = /^(?!.*\s{2})[\p{L}\p{N}\s+&()'.,!*#:_@’$;\/-]+$/u;
// this regular expression is used to validate that a string consists of one or more words,
// with each word containing only alphanumeric characters (letters from any language and numbers) with some symbols	, and separated by one space
export const UNIVERSITY_REGEX = /^(?!.* {2})[\p{L}\p{N}\s.,+_\/“”#;^'()"&.*:@’$|´\x93\x94-]+$/u;
// this regular expression is used to validate that a string consists of one or more words,
// with each word containing only alphanumeric characters (letters from any language and numbers), and separated by one space
export const STUDY_MAJOR_REGEX = /^(?!.*\s{2})[\p{L}\p{N}\s\-&]+$/u;
// this regular expression is used to validate that a string consists of one or two words,
// with each word containing only alphanumeric characters (letters and numbers), including Arabic characters separated by one space
export const NAME_REGEX = /^\s*[a-zA-Z\u0621-\u064A]+([- ]?[a-zA-Z\u0621-\u064A]+)?\s*$/;
// this regular expression is used to validate that a string consists of one or more words,
// with each word containing only alphanumeric characters (letters and numbers), including Arabic characters and dash symbol, and separated by one space
export const ALPHA_NUM_DASH_REGEX = /^[A-Za-z0-9\u0621-\u064A\u0660-\u0669\-\s]+$/;
export const ALPHA_REGEX = /^[a-zA-Z\u0621-\u064A ]+$/;
// Matches exactly one numeric digit (0–9). Used for single-digit input validation.
export const ONE_NUM_REGEX = /^[0-9]{1}$/;
// Matches exactly one character (a–z, A–Z). Used for single-character input validation.
export const ONE_CHAR_REGEX = /^[a-zA-Z]{1}$/;
//Regular expression to parse a string representation of a RegExp
export const REGEXP_STRING_PATTERN = /^\/(.+)\/([a-z]*)$/i;
// Only allow digits if decimalPlaces is 0)
// Allow decimals if decimalPlaces > 0
export const GET_NUMBER_WITH_DECIMAL_LIMIT_REGEX = ({
	numberOfAllowedDecimal,
}: {
	numberOfAllowedDecimal: number | undefined;
}): RegExp => {
	return new RegExp(
		numberOfAllowedDecimal && numberOfAllowedDecimal > 0 ? `^\\d*\\.?\\d{0,${numberOfAllowedDecimal}}$` : `^\\d*$`,
	);
};

/**
 * Cleans HTML tags from the provided HTML content, specifically for use with the TinyMCE editor.
 * Removes <style> and <head> sections, all remaining HTML tags, and non-breaking spaces.
 *
 * @param htmlContent - The HTML content to be cleaned.
 * @returns The cleaned plain text content.
 */
export function cleanHtmlTags({ htmlContent }: { htmlContent: string }): string {
	return htmlContent
		.replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
		.replace(/<head[\s\S]*?>[\s\S]*?<\/head>/gi, '')
		.replace(/<[^>]*>/g, '') // remove remaining HTML tags
		.replace(/&nbsp;/gi, '')
		.trim();
}
