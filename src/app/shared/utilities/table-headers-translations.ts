import { TranslationsObjectType } from '@shared/models/table-headers-translations.model';

export function generateTranslationsObject(
	translationsObject: Record<string, Record<string, string>>,
): TranslationsObjectType {
	return Object.keys(translationsObject).reduce((acc, lang) => {
		acc[lang] = translationsObject[lang];
		return acc;
	}, {} as TranslationsObjectType);
}
