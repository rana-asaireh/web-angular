import { DynamicInput } from '@shared/models/dynamic-input.model';

export interface JobSubmitSchema {
	mainSection: JobSubmitPrimarySection[];
}

export interface JobSubmitField extends DynamicInput {
	hasVisibilityOption?: boolean;
	hasPermissionToShow: unknown;
	hasPermissionToEdit: unknown;
	classes?: string;
	dropdownListApiKey?: string;
}
export interface JobSubmitSecondaryFields {
	hasPermission: unknown;
	showAs: 'input' | 'info';
	isShown: boolean;
	showWhen: {
		affectingFieldKeyIs: string; // affecting field key
		dependOn: 'specificFieldValue' | 'anyFieldValue' | 'settings'; // one of them
		affectingSettingsValueIs: string; //or
		affectingFieldValueInclude: string[]; // to handle all cases array.include,
	};
	title: string;
	values: unknown;
	fields: JobSubmitField[];
}
export interface JobSubmitPrimarySection {
	title?: string;
	classes?: string;
	style?: string;
	hasPermission: unknown;
	cardType: 'single' | 'multiple';
	primaryFieldsGroups: {
		title: string;
		classes?: string;
		hasPermissionToShow: unknown;
		hasPermissionToEdit: unknown;
		primaryFields: JobSubmitField[];
		secondaryFields?: JobSubmitSecondaryFields[];
	}[];
}
