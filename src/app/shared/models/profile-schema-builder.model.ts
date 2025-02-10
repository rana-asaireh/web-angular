export interface SchemaUtilsType {
	apiCalls?: {
		[key: string]: any;
	};
	dataSource: { [key: string]: any };
	pipe: { [key: string]: any };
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
