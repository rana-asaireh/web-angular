export enum INVIEWS_LEVEL {
	LOW = 'level_1',
	MID = 'level_2',
	HIGH = 'level_3',
	VERY_HIGH = 'level_4',
}

export const INVIEWS_INVITATION_STATUS = {
	ACCEPTED: 'accepted',
	REJECTED: 'rejected',
	IN_PROGRESS: 'in_progress',
	SUBMITTED: 'submitted',
	COMPLETED: 'completed',
	INCOMPLETE: 'incomplete',
	WITHDRAWED: 'withdrawed',
	INVITED: 'invited',
};
export const CULTURE_FITS = [
	'competition',
	'attention_for_detail',
	'innovation',
	'outcome_orientation',
	'stability',
	'supportiveness',
	'team_orientation',
];

export const INVIEWS_TRAITS_TYPES = {
	PROFESSIONALS: 'PROFESSIONALS',
	MILITARY: 'MILITARY',
	AVIATION: 'AVIATION',
	BLUE_COLLAR: 'BLUE_COLLAR',
	SCHOOL_STUDENTS: 'SCHOOL_STUDENTS',
};

export const INVIEWS_REPORT_TYPE = {
	PDF: 'pdf',
	REPORT: 'report',
};

export const TEST_PASS_PERCENTAGE_DEFAULT_VALUE = 70;
export const TEST_PASS_PERCENTAGE_KEY = 'test_pass_percentage';
export const MILITARY_TRAITS_LEVELS_DEFAULTS = {
	dominance: {
		value: 100,
		weight: 4,
	},
	sociability: {
		value: 50,
		weight: 4,
	},
	attention_seeking: {
		value: 0,
		weight: 3,
	},
	consideration: {
		value: 50,
		weight: 6,
	},
	generosity: {
		value: 100,
		weight: 4,
	},
	cooperation: {
		value: 100,
		weight: 6,
	},
	achievement: {
		value: 100,
		weight: 7,
	},
	order: {
		value: 100,
		weight: 5,
	},
	self_control: {
		value: 100,
		weight: 6,
	},
	responsibility: {
		value: 100,
		weight: 7,
	},
	non_delinquency: {
		value: 100,
		weight: 5,
	},
	virtue: {
		value: 100,
		weight: 3,
	},
	adjustment: {
		value: 50,
		weight: 5,
	},
	even_tempered: {
		value: 100,
		weight: 5,
	},
	optimism: {
		value: 50,
		weight: 6,
	},
	intellectual_efficiency: {
		value: 100,
		weight: 6,
	},
	ingenuity: {
		value: 50,
		weight: 3,
	},
	curiosity: {
		value: 50,
		weight: 4,
	},
	aesthetics: {
		value: 0,
		weight: 3,
	},
	tolerance: {
		value: 50,
		weight: 4,
	},
	depth: {
		value: 50,
		weight: 4,
	},
};

export const AI_TECHNICAL_INTERVIEW = 'AI_TECHNICAL';

/** Inviews target profile type key (Misk assessment → English-only interview language in job submit). */
export const MISK_ASSESMENT = 'MISK_ASSESSMENT';
