import { Option } from '@shared/models/dynamic-input.model';

export const CANDIDATE_FORMULA_KEY = 'matching_formula';

export const OTHER_OPTIONS_RELATION: Option[] = [{ _id: '=', option: '=' }];

export const ALL_OPTIONS_RELATIONS: Option[] = [
	{ _id: '<', option: '<' },
	{ _id: '>', option: '>' },
	{ _id: '>=', option: '>=' },
	{ _id: '<=', option: '<=' },
	{ _id: 'has_value', option: 'settings.form_builder.has_value' },
	...OTHER_OPTIONS_RELATION,
];
