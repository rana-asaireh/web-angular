import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Translation, TranslationDropdownValue } from '@shared/models/translations.model';
import { ProfileSchemaBuilderCustomView } from './profile-schema-builder.model';
import { RegistrationFormCategory } from './registration-form-category.model';

export interface RegistrationFormSection {
	_id?: string;
	title?: string;
	fields: DynamicInput[];
	modalTitle?: string;
}

export interface RegistrationFormStep {
	_id?: string;
	order: number;
	steps_count: number;
	title?: string;
	sections: RegistrationFormSection[];
}

export interface RegistrationForm {
	_id: string;
	category?: string | RegistrationFormCategory;
	main?: boolean;
	selected?: boolean;
	deleted?: boolean;
	name: string;
	icon: string;
	image: string;
	is_background: boolean;
	dynamic_registration_form?: boolean;
	steps: RegistrationFormStep[];
	career_fair?: boolean;
	is_internal_data_hub?: boolean;
	// TODO:: to update TranslationDropdownValue to general name
	translations: Translation;
	created_at?: Date;
	updated_at?: Date;
	description?: {
		description?: string;
		translations?: TranslationDropdownValue;
	};
}

export interface Schema extends RegistrationFormSection {
	fullWidth?: boolean;
	customView?: ProfileSchemaBuilderCustomView;
	section?: string;
	apiCallKey: string;
	editModalButtonType: 'section' | 'perCard';
}

export type RegistrationFormExtendedFields = { [key: string]: DynamicInput[] };
