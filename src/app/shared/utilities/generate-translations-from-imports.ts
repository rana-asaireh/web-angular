import { BulkJobTemplateFieldsTranslations } from '@shared/models/job-template.model';

export function generateTranslationsFromImports({
	headers,
	values,
	isJobPost = false,
}: {
	headers: string[];
	values: string[];
	isJobPost?: boolean;
}): BulkJobTemplateFieldsTranslations {
	const translations = {};
	const map = new Map();
	const translationKeywords = [
		['job requirements', 'تفصايل متطلبات الوظيفة', 'متطلبات العمل'],
		['job description', 'الوصف الوظيفي'],
		['job title', 'عنوان الوظيفة', 'المسمى الوظيفي'],
	];

	map.set(translationKeywords[0], 'job_requirements');
	map.set(translationKeywords[1], 'job_description');
	map.set(translationKeywords[2], isJobPost ? 'title' : 'job_title');

	translationKeywords.forEach(translationKeywordItem => {
		headers
			.filter(header => translationKeywordItem.some(Keyword => header.toLowerCase().includes(Keyword)))
			.forEach(header => {
				const headerValueIndex = headers.findIndex(item => item === header) - 1;
				// we folllow a custom template for the file to get language
				const langIndex = header.lastIndexOf('-') + 2;
				const lang = header.slice(langIndex).trim();
				translations[lang] = {
					...translations[lang],
					[map.get(translationKeywordItem)]: values[headerValueIndex],
				};
			});
	});

	return translations;
}
