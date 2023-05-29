export const COLORS = {
	primary: '--primary',
	secondary: '--secondary',
	headings: '--headings',
	bodyColor: '--body-color',
};
export const LANGUAGE = {
	AR: 'ar',
	EN: 'en',
};
export const META_TAGS_NAMES = {
	TITLE: 'title',
	DESCRIPTION: 'description',
	TYPE: 'type',
	IMAGE: 'image',
	URL: 'url',
	KEYWORDS: 'keywords',
};

const LANGUAGE_ABBREVIATION = {
	AR: 'عربيه',
	EN: 'EN',
};

const LANGUAGE_FULL_TEXT = {
	AR: 'العربية',
	EN: 'English',
};

export enum LANGUAGE_TEXT_TYPE {
	ABBREVIATION = 'abbreviation',
	FULL_TEXT = 'full_text',
}

export const ALL_LANGUAGES_NAMES_TYPES = {
	EN: {
		[LANGUAGE_TEXT_TYPE.ABBREVIATION]: LANGUAGE_ABBREVIATION.EN,
		[LANGUAGE_TEXT_TYPE.FULL_TEXT]: LANGUAGE_FULL_TEXT.EN,
	},
	AR: {
		[LANGUAGE_TEXT_TYPE.ABBREVIATION]: LANGUAGE_ABBREVIATION.AR,
		[LANGUAGE_TEXT_TYPE.FULL_TEXT]: LANGUAGE_FULL_TEXT.AR,
	},
};
