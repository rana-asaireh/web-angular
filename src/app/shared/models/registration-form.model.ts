import { DynamicInput } from '@shared/models/dynamic-input.model';

export interface RegistrationFormSection {
	_id?: string;
	title: string;
	fields?: DynamicInput[];
}

export interface RegistrationFormStep {
	_id?: string;
	order: number;
	sections: RegistrationFormSection[];
}

export interface RegistrationForm {
	_id: string;
	main?: boolean;
	selected?: boolean;
	deleted?: boolean;
	name: string;
	icon: string;
	image: string;
	steps: RegistrationFormStep[];
	createdAt?: Date;
	updatedAt?: Date;
}
