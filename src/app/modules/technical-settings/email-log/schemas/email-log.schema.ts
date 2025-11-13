import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { NOW } from '@shared/constants/general';
import { EMAIL_LOG_STATUS } from '../models/email-log.model';

export const emailLogSchema: FiltersSchema[] = [
	{
		key: 'subject',
		label: 'subject',
		isDateRangeSchema: true,
		filter_inputs: [
			{
				config: { hideTopLabel: true, translationsPrefix: 'technical_settings.email_log' },
				key: 'subject',
				label: 'subject',
				placeholder: 'subject',
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'demob_date',
		label: 'Demob Date',
		isDateRangeSchema: true,
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'date_from',
				label: 'date_from',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				validations: { max_date: NOW },
				key: 'date_to',
				label: 'date_to',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'status',
		label: 'status',
		filter_inputs: [
			{
				config: { hideTopLabel: true, translationsPrefix: 'technical_settings.email_log' },
				key: 'email_status',
				label: 'status',
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				options: Object.values(EMAIL_LOG_STATUS).map((status: string) => {
					return {
						_id: status,
						option: status,
					};
				}),
			},
		],
	},
];
