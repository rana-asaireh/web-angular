import { Translations } from '@shared/models/job-seeker-translation-field.model';

export interface Validations {
	exists: boolean;
	minLength: number;
	maxLength: number;
}

export interface Field {
	key: string;
	label: string;
	type: string;
	placeholder: string;
	translations: Translations;
	multiple: boolean;
	children: any[];
	options: any[];
	validations: Validations;
	allowed_effect: string;
	pre_defined: boolean;
}

export interface Section {
	fields: Field[];
	_id: string;
	title: string;
}

export interface Step {
	_id: string;
	order: number;
	sections: Section[];
}

export interface RegistrationFormItemModel {
	_id: string;
	name: string;
	main: boolean;
	image?: string;
	icon?: string;
	steps: Step[];
	createdAt: Date;
	updatedAt: Date;
}

// registration-form-item.model
export interface RegistrationForm {
	main: boolean;
	selected: boolean;
	deleted: boolean;
	_id: string;
	name: string;
	icon: string;
	image: string;
	steps: Step[];
	createdAt: Date;
	updatedAt: Date;
	__v: number;
}
