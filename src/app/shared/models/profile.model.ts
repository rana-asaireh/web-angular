import { User } from '@shared/models/user.model';
import { Skill } from '@shared/models/skills.model';
import { Tag } from '@shared/models/tag.model';

export interface ProfileSkill {
	_id: string;
	skill: Skill;
	level: string;
}

export interface Language2 {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v?: number;
	createdAt?: Date;
	updatedAt?: Date;
}

export interface Language {
	_id: string;
	language: Language2;
	level: string;
}

export interface Sector {
	order: number;
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface Country {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_seeker: string;
	job_post: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface City {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_seeker: string;
	job_post: string;
	country: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface WorkExperience {
	currently_working: boolean;
	_id: string;
	company: string;
	job: string;
	sector: Sector;
	country: Country;
	city: City;
	start_date: Date;
	end_date: Date;
	roles_and_responsibilities: string;
}

export interface Country2 {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_seeker: string;
	job_post: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface City2 {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_seeker: string;
	job_post: string;
	country: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface UniversityOrSchool {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_seeker: string;
	job_post: string;
	country: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface FieldOfStudy {
	job_seeker_enabled: boolean;
	_id: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface EducationalQualification {
	order: number;
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface EducationInformation {
	currently_studying: boolean;
	_id: string;
	country: Country2;
	city: City2;
	university_or_school: UniversityOrSchool;
	field_of_study: FieldOfStudy;
	educational_qualification: EducationalQualification;
	grading_system: number;
	grade: number;
	start_date: Date;
	end_date: Date;
}

export interface CurrentCityOfResidence {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_seeker: string;
	job_post: string;
	country: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface CurrentCountryOfResidence {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_seeker: string;
	job_post: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface Gender {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface MaritalStatus {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface Nationality {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_seeker: string;
	job_post: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface VisaStatus {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface ExperienceLevel {
	order: number;
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	experience_from: number;
	experience_to: number;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface FunctionalArea {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface SectorExperience {
	order: number;
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface HighestEducation {
	order: number;
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}
export interface JobType {
	order: number;
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}
export interface ProfileCertificate {
	start_date: string;
	end_date: string;
	document: string;
	institute_name: string;
	certificate: string;
}

export interface ApplicationRating {
	comment: string;
	by: User[];
	rating: number;
}

export interface Profile {
	sequential_id: number;
	complete_step: number;
	completed: boolean;
	deleted: boolean;
	type: string;
	_id: string;
	first_name: string;
	last_name: string;
	email: string;
	cvs: any[];
	skills: ProfileSkill[];
	languages: Language[];
	work_experiences: WorkExperience[];
	education_information: EducationInformation[];
	certificates: ProfileCertificate[];
	tags: Tag[];
	__v: number;
	confirmation_token?: any;
	confirmed: boolean;
	current_city_of_residence: CurrentCityOfResidence;
	current_country_of_residence: CurrentCountryOfResidence;
	date_of_birth: Date;
	driving_license: boolean;
	employee_id: string;
	ex_employee: boolean;
	gender: Gender;
	marital_status: MaritalStatus;
	mobile_number: string;
	nationality: Nationality;
	visa_status: VisaStatus;
	expected_monthly_salary: string;
	experience_level: ExperienceLevel;
	functional_area: FunctionalArea;
	job_by_title: string;
	last_month_salary: number;
	prior_work_experience: boolean;
	sector_experience: SectorExperience;
	years_of_experience: number;
	highest_education: HighestEducation;
	profile_picture: string;
	profile_video: string;
	job_seeker_sequential_id: number;
	summary: string;
	ratings: ApplicationRating[];
	total_rating?: number;
}
