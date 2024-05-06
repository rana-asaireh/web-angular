import { DynamicInput } from '@shared/models/dynamic-input.model';

export interface JobSubmitSchema {
	mainSection: JobSubmitPrimarySection[];
}

export interface JobSubmitField extends DynamicInput {
	hasVisibilityOption?: boolean;
	hasPermissionToShow: unknown;
	hasPermissionToEdit: unknown;
	dropdownListApiKey?: { apikey: string; params?: { [key: string]: string } };
	showAs?: 'input' | 'info';
	isShown?: boolean;
	showWhen?: ShowWhen;
}
export interface JobSubmitPrimarySection {
	title?: string;
	classes?: string;
	style?: string;
	hasPermission: unknown;
	primaryFieldsGroups: {
		title: string;
		classes?: string;
		hasPermissionToShow: unknown;
		hasPermissionToEdit: unknown;
		showWhen?: ShowWhen;
		primaryFields: JobSubmitField[];
	}[];
}

export interface ShowWhen {
	affectingFieldKeyIs?: string; // affecting field key
	dependOn?: 'specificFieldValue' | 'anyFieldValue' | 'settings'; // one of them
	affectingSettingsValueIs?: string; //or
	affectingFieldValueInclude?: string[]; // to handle all cases array.include,
}
