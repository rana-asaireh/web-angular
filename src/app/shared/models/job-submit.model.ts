import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Observable } from 'rxjs';
import { FormGroup } from '@angular/forms';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

export interface JobSubmitSchema {
	mainSection: JobSubmitPrimarySection[];
}

export interface JobSubmitField extends DynamicInput {
	hasVisibilityOption?: boolean;
	hasPermissionToShow: unknown;
	hasPermissionToEdit: unknown;
	dropdownListApiKey?: GenericApiType;
	showAs?: 'input' | 'info';
	isShown?: boolean;
	showWhen?: ShowWhen;
}
export interface JobSubmitPrimarySection {
	title?: string;
	classes?: string;
	style?: string;
	hasPermission: unknown;
	primaryFieldsGroups: PrimaryFieldsGroups[];
}

export interface ShowWhen {
	affectingFieldKeyIs?: string; // affecting field key
	dependOn?: 'specificFieldValue' | 'anyFieldValue' | 'settings'; // one of them
	affectingSettingsValueIs?: string; //or
	affectingFieldValueInclude?: string[]; // to handle all cases array.include,
}

export interface JobSubmitUtils {
	loadDropdownListOptions: ({
		apiKey,
		params,
		input,
	}: {
		apiKey: string;
		params?: { [key: string]: string };
		input: JobSubmitField;
		storeResponseInLocalKey?: string;
	}) => Observable<any>;
	loadFieldsDynamically: ({ apiKey }: { apiKey: string }) => Observable<unknown>;
	checkIfFieldIsShown: ({
		showWhenObject,
		websiteSettings,
		form,
	}: {
		showWhenObject: ShowWhen;
		websiteSettings: WebsiteSettings;
		form: FormGroup;
	}) => boolean;
}

export interface PrimaryFieldsGroups {
	title: string;
	classes?: string;
	hasPermissionToShow: unknown;
	hasPermissionToEdit: unknown;
	showWhen?: ShowWhen;
	dynamicFieldsApi?: GenericApiType;
	dynamicFieldFromLocalFieldKey?: string;
	primaryFields: JobSubmitField[];
}

interface GenericApiType {
	apikey: string;
	params?: { [key: string]: string };
	storeResponseInLocalKey?: string;
}

export interface CheckIfFieldIsShownType {
	showWhenObject: ShowWhen;
	websiteSettings: WebsiteSettings;
	form: FormGroup;
}
