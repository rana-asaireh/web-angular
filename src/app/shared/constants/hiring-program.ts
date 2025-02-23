import { Option } from '@shared/models/dynamic-input.model';

export const CANDIDATE_FORMULA_KEY = 'matching_formula';

export const OTHER_OPTIONS_RELATION: Option[] = [{ _id: '=', option: '=' }];

export const ALL_OPTIONS_RELATION: Option[] = [
	{ _id: '<', option: '<' },
	{ _id: '>', option: '>' },
	{ _id: '>=', option: '>=' },
	{ _id: '<=', option: '<=' },
	{ _id: 'has_value', option: 'settings.form_builder.has_value' },
	{ _id: 'at_least', option: 'settings.hiring_program.at_least' },
	{ _id: 'at_most', option: 'settings.hiring_program.at_most' },
	...OTHER_OPTIONS_RELATION,
];
