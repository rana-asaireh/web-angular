import { Option } from '@shared/models/dynamic-input.model';

export const HIRING_PROGRAM_FORMULA_KEY = 'matching_formula';

export const HAS_VALUE_KEY = '$hasValue';

export const HAS_VALUE_OPTION = { _id: HAS_VALUE_KEY, option: 'settings.form_builder.has_value' };

export const OTHER_OPTIONS_RELATION: Option[] = [{ _id: '$eq', option: '=' }, HAS_VALUE_OPTION];

export const ALL_OPTIONS_RELATIONS: Option[] = [
	{ _id: '$lt', option: '<' },
	{ _id: '$gt', option: '>' },
	...OTHER_OPTIONS_RELATION,
	{ _id: '$gte', option: '>=' },
	{ _id: '$lte', option: '<=' },
];

export const SALARY_SCALE_UNITS_KEY = 'extra_details.salary_scale_units';
