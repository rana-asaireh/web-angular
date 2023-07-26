import { LANGUAGE } from '@shared/constants/website-settings';

export function translateDropDownField(field: any, language = LANGUAGE.AR.toUpperCase()): void {
	if (field && field.translations) {
		field.job_post = field.translations?.[language]?.job_post;
		field.job_seeker = field.translations?.[language]?.job_seeker;
	}
}
