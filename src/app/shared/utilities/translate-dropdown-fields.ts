export function translateDropDownField(field: any): void {
	if (field && field.translations) {
		field.job_post = field.translations?.AR?.job_post;
		field.job_seeker = field.translations?.AR?.job_seeker;
	}
}
