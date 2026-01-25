import { Rating } from './ratings.model';
import { Skill } from '@shared/models/skills.model';
import { Tag } from '@shared/models/tag.model';
import { RegistrationForm } from '@shared/models/registration-form.model';
import { DropdownItem, DropdownListItem } from './dropdown-list-item.model';
import { InternalDatabaseFields } from './internal-database.model';
import { Currency } from './currency.model';
import { UploadedBy } from './applicant';

export interface ProfileSkill {
	_id: string;
	skill: Skill;
	level: string;
}

export interface Language {
	_id: string;
	language: DropdownListItem;
	level: string;
}

export interface Sector extends DropdownListItem {
	order: number;
}

export interface City extends DropdownListItem {
	country: string;
}

export interface WorkExperience {
	currently_working: boolean;
	_id: string;
	company: string;
	job: string;
	sector: Sector;
	country: DropdownListItem;
	city: City;
	start_date: Date;
	end_date: Date;
	roles_and_responsibilities: string[];
	project_field?: DropdownItem;
	project_sub_field?: DropdownItem;
	project_product?: DropdownItem;
	remark?: string;
}

export interface UniversityOrSchool extends DropdownListItem {
	country: string;
}

export interface EducationalQualification extends DropdownListItem {
	order: number;
}

export interface EducationInformation {
	currently_studying: boolean;
	_id: string;
	country: DropdownListItem;
	city: City;
	university_or_school: UniversityOrSchool;
	field_of_study: DropdownListItem;
	educational_qualification: EducationalQualification;
	grading_system: number;
	grade: number;
	start_date: Date;
	end_date: Date;
}

export interface CurrentCityOfResidence extends DropdownListItem {
	country: string;
}

export interface ExperienceLevel extends DropdownListItem {
	order: number;
	experience_from: number;
	experience_to: number;
}

export interface SectorExperience extends DropdownListItem {
	order: number;
}

export interface HighestEducation {
	id?: number;
	order: number;
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	key?: string;
	created_at?: Date;
	updated_at?: Date;
}
export interface JobType extends DropdownListItem {
	order: number;
}
export interface ProfileCertificate {
	start_date: string;
	end_date: string;
	document: string;
	institute_name: string;
	certificate: string;
}
type DraftRegistrationProfile = Omit<Profile, 'draft_registration'>;
export interface DraftRegistrationStep {
	step_index: number;
	draft: DraftRegistrationProfile;
}

export interface Profile {
	sequential_id: number;
	complete_step: number;
	completed: boolean;
	deleted: boolean;
	type: string;
	_id: string;
	draft_registration: DraftRegistrationStep[];
	ai_parsed_data?: DraftRegistrationProfile;
	first_name: string;
	last_name: string;
	full_name: string;
	email: string;
	cvs: any[];
	skills: ProfileSkill[];
	from_integration?: string[];
	languages: Language[];
	work_experiences: WorkExperience[];
	education_information: EducationInformation[];
	certificates: ProfileCertificate[];
	tags: Tag[];
	__v: number;
	confirmation_token?: any;
	confirmed: boolean;
	current_city_of_residence: CurrentCityOfResidence;
	current_country_of_residence: DropdownListItem;
	date_of_birth: Date;
	driving_license: boolean;
	country_of_issue?: string;
	employee_id: string;
	ex_employee: boolean;
	gender: DropdownListItem;
	marital_status: DropdownListItem;
	mobile_number: string;
	nationality: DropdownListItem;
	visa_status: DropdownListItem;
	expected_monthly_salary: string;
	expected_monthly_salary_to_sys_currency: string;
	experience_level: ExperienceLevel;
	functional_area: DropdownListItem;
	job_by_title: string;
	last_month_salary: number;
	prior_work_experience: boolean;
	sector_experience: SectorExperience;
	years_of_experience: number;
	highest_education: HighestEducation;
	profile_picture: string;
	profile_video: string;
	jssi: number;
	summary: string;
	ratings: Rating[];
	total_rating?: number;
	updated_at: Date;
	internal_database_fields?: InternalDatabaseFields;
	middle_name?: string;
	address1?: string;
	second_nationality?: DropdownListItem;
	home_number?: string;
	joining_date?: Date;
	registration_form: RegistrationForm;
	custom_fields: any;
	created_at?: Date;
	last_login_date?: Date;
	preferred_currency?: Currency;
	uploaded_by: UploadedBy;
	from_internal_database?: boolean;
	blacklisted: boolean;
	uae_pass_profile_id?: string;
	microsoft_teams_url?: string;
	linkedin_url?: string;
	facebook_url?: string;
	twitter_url?: string;
	grandfather_name?: string;
	is_profile_ai_parsed?: boolean;
	from_internal_data_hub?: boolean;
	internal_data_hub_fields?: any;
	is_internal?: boolean;
}
