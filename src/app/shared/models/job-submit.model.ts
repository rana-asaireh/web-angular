import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Observable } from 'rxjs';
import { FormArray, FormGroup } from '@angular/forms';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

export interface JobSubmitSchema {
	languages: JobSubmitField;
	mainSection: JobSubmitPrimarySection[];
}

export interface JobSubmitField extends DynamicInput {
	visibilityKey?: string;
	hasVisibilityOption?: boolean;
	hasPermissionToShow?: string;
	hasPermissionToEdit?: string;
	actionChangedKey?: string;
	dropdownListApiKey?: GenericApiType;
	showAs?: 'input' | 'info';
	isShown?: boolean;
	showWhen?: ShowWhen;
	fieldClasses?: string;
	children?: JobSubmitField[];
	compositeFieldAnswer?: { [key in string]: string }[];
}
export interface JobSubmitPrimarySection {
	title?: string;
	withAsterisk?: boolean;
	classes?: string;
	style?: string;
	hasPermissionToShow?: string;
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
		storeResponseInLocalKey,
		patchValueByDefault,
		key,
		form,
	}: {
		apiKey: string;
		params?: { [key: string]: string };
		storeResponseInLocalKey?: string;
		patchValueByDefault?: boolean;
		key?: string;
		form?: FormGroup;
	}) => Observable<any>;
	loadFieldsDynamically: ({
		apiKey,
	}: {
		apiKey: string;
		params: { [key: string]: any };
		visibilityKey?: string;
		storeResponseInLocalKey?: string;
	}) => Observable<unknown>;
	checkIfFieldIsShown: ({
		showWhenObject,
		form,
		permissionHandlerKey,
	}: {
		showWhenObject?: ShowWhen;
		form: FormGroup;
		permissionHandlerKey?: string;
	}) => boolean;
	actionChanged: { [key: string]: ($event: any) => void };
	hasPermissionHandler: { [key: string]: () => boolean };
	actionHandler: { [key: string]: ($event?: any) => void };
	hasEditHandler: { [key: string]: ({ form }: { form?: FormGroup }) => boolean };
	composite: {
		[key: string]: ({
			schema,
			form,
			answer,
			index,
		}: {
			schema?: JobSubmitField;
			form: FormArray;
			answer?: { [key in string]: string };
			index?: number;
		}) => void;
	};
	actionCleared: { [key: string]: ($event: any) => void };
	checkVisibilityStatus: ({ fieldKey }: { fieldKey?: string }) => boolean;
}

export interface PrimaryFieldsGroups {
	title?: string;
	classes?: string;
	withAsterisk?: boolean;
	key?: string;
	hasPermissionToShow?: string;
	hasPermissionToEdit?: unknown;
	showWhen?: ShowWhen;
	dynamicFieldsApi?: Omit<GenericApiType, 'lastPageScrolledTo'>;
	primaryFields: JobSubmitField[];
}

interface GenericApiType {
	apiKey: string;
	params?: { [key: string]: any };
	storeResponseInLocalKey?: string;
	patchValueByDefault?: boolean;
	visibilityKey?: string;
	searchKey?: string;
	lastPageScrolledTo: number;
}

export interface CheckIfFieldIsShownType {
	showWhenObject: ShowWhen;
	websiteSettings: WebsiteSettings;
	form: FormGroup;
	permissionHandlerKey?: string;
}

export const SECTION_KEYS = {
	RECRUITERS: 'recruiters',
	HIRING_MANAGERS: 'hiringManagers',
	ORG_STRUCTURE: 'orgStructure',
	APPROVERS: 'approvers',
	INVIEWS: 'inviews',
};

export const ORG_STRUCTURE_PREFIX = {
	ORG_STRUCTURE: 'org_structure',
	RECRUITERS: 'recruiter',
	HIRING_MANAGERS: 'hiring_manager',
	APPROVERS: 'approvers',
};
