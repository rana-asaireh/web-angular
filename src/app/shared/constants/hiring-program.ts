import { Option } from '@shared/models/dynamic-input.model';

export const HIRING_PROGRAM_FORMULA_KEY = 'matching_formula';

export const OTHER_OPTIONS_RELATION: Option[] = [{ _id: '$eq', option: '=' }];

export const ALL_OPTIONS_RELATIONS: Option[] = [
	{ _id: '$lt', option: '<' },
	{ _id: '$gt', option: '>' },
	...OTHER_OPTIONS_RELATION,
	{ _id: '$gte', option: '>=' },
	{ _id: '$lte', option: '<=' },
	{ _id: '$hasValue', option: 'settings.form_builder.has_value' },
];
