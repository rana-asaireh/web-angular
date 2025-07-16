import { DropdownListItem } from './dropdown-list-item.model';
import { Translation } from './translations.model';
import { DynamicInput } from './dynamic-input.model';

export interface SchemaUtilsType {
	apiCalls?: {
		[key: string]: any;
	};
	dataSource: { [key: string]: any };
	pipe: PipeUtilsSchema;
	actions: { [key: string]: any };
	changeApiValue: { [key: string]: any };
}
export interface ActionButtonClickedType {
	action: string;
	fieldValue: string;
}

export interface CompositeSchemaUtilType {
	job_seeker: string;
	translations: {
		AR: { job_seeker: string };
		EN: { job_seeker: string };
	};
}

export interface ProfileSchemaBuilderCustomViewFields {
	title?: string;
	fields: string[];
	separator?: string;
	withSpacing?: string;
	formatterKey?: string;
	isList?: boolean;
	type?: string;
}
export interface ProfileSchemaBuilderCustomView {
	mainTitle: { title: string; formatterKey: string };
	fields: ProfileSchemaBuilderCustomViewFields[];
	actionButton?: {
		icon?: string;
		label: string;
		actionKey: string;
	};
}

export type ProfileTranslationPipe = { translations: Translation; name: string; job_seeker: string };

export type PipeUtilsSchema = {
	age: (data: string) => string;
	date: (
		key: string,
		field: { key: string; currently_working?: boolean; currently_studying?: boolean; start_date: string } | string,
	) => string | null;
	language: (langs: [string | { language: DropdownListItem; level: string }]) => string;
	text: (data: ProfileTranslationPipe | string[]) => string;
	booleanType: (data?: boolean) => string;
	rolesAndResponsibilities: (rolesAndResponsibilities: string[]) => string[] | string;
	composite: (data: { value: string[] | CompositeSchemaUtilType[] }) => string[];
	salary: (data: { currency: string; value: string }) => string;
	dropdown_list: (fieldValue: ProfileTranslationPipe, field: DynamicInput) => string;
	multiple_choices: (fieldValue: string[], field: DynamicInput) => string;
	single_choices: (fieldValue: string, field: DynamicInput) => string;
};
