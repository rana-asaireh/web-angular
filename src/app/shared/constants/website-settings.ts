export const COLORS = {
	primary: '--primary',
	secondary: '--secondary',
	headings: '--headings',
	bodyColor: '--body-color',
	primary100: '--primary-100',
	primary300: '--primary-300',
};
export const LANGUAGE = {
	AR: 'ar',
	EN: 'en',
};

export const LANGUAGE_UPPER_CASE = {
	AR: 'AR',
	EN: 'EN',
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
	AR: 'عربي',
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

export const MICROSOFT_SEND_INTERVIEW_TIME = {
	AFTER_CANDIDATE_ACCEPTANCE: 'after_candidate_acceptance',
	AFTER_INTERVIEW_CREATION: 'after_interview_creation',
};

export const ENABLE_SHARE_WTIH_CLIENT_KEY = 'enable_share_with_client';

export const OFFER_DOCUMENT_TYPES = {
	CV: 'cv',
	ONBOARDING_DOCUMENTS: 'onboarding_documents',
	OFFER_DOCUMENT: 'offer_document',
	EVALUATION_FORM: 'evaluation_form',
};

export const LOGIN_SOURCE = {
	SSO: 'sso',
};
