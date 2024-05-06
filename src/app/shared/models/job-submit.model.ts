import { DynamicInput } from '@shared/models/dynamic-input.model';

export interface JobSubmitSchema {
	mainSection: JobSubmitPrimarySection[];
}

export interface JobSubmitField extends DynamicInput {
	hasVisibilityOption?: boolean;
	hasPermissionToShow: unknown;
	hasPermissionToEdit: unknown;
	classes?: string;
	dropdownListApiKey?: { apikey: string; params?: { [key: string]: string } };
}
export interface JobSubmitPrimarySection {
	title?: string;
	classes?: string;
	style?: string;
	hasPermission: unknown;
	showAs?: 'input' | 'info';
	isShown?: boolean;
	showWhen?: {
		affectingFieldKeyIs: string; // affecting field key
		dependOn: 'specificFieldValue' | 'anyFieldValue' | 'settings'; // one of them
		affectingSettingsValueIs: string; //or
		affectingFieldValueInclude: string[]; // to handle all cases array.include,
	};
	primaryFieldsGroups: {
		title: string;
		classes?: string;
		hasPermissionToShow: unknown;
		hasPermissionToEdit: unknown;
		primaryFields: JobSubmitField[];
	}[];
}
