export function translateDropDownField(field: any, language = 'AR'): void {
	if (field && field.translations) {
		field.job_post = field.translations?.[language]?.job_post;
		field.job_seeker = field.translations?.[language]?.job_seeker;
	}
}
