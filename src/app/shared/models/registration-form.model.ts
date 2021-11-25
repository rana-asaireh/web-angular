import { JobSeekerDynamicInput } from '@shared/models/job-seeker-dynamic-field.model';

export interface Validations {
	exists: boolean;
	minLength: number;
	maxLength: number;
}

export interface RegistrationFormSection {
	_id: string;
	title: string;
	fields: JobSeekerDynamicInput[];
}

export interface RegistrationFormStep {
	_id: string;
	order: number;
	sections: RegistrationFormSection[];
}

export interface RegistrationForm {
	_id: string;
	main: boolean;
	selected: boolean;
	deleted: boolean;
	name: string;
	icon: string;
	image: string;
	steps: RegistrationFormStep[];
	createdAt: Date;
	updatedAt: Date;
}
