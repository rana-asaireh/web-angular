import { Translation } from '@shared/models/translations.model';
import { Agency, Cv } from './agency.model';
import { OrgStructure } from './org-structure';
import { Employer, EmployerCompany } from './employer.model';
import { Admin } from './admin.model';
import { PaginatedResponse } from './paginated.model';
import { Certificate } from './certificate.model';
import { DropdownListItem } from './dropdown-list-item.model';
export interface User {
	roles: Role[];
	driving_license: string;
	date_of_birth: string;
	full_name?: string;
	deleted: boolean;
	type: string;
	_id: string;
	first_name: string;
	middle_name: string;
	last_name: string;
	email: string;
	created_at: Date;
	updated_at: Date;
	phone_number: string;
	mobile_number: string;
	last_login_date: Date;
	login_count: number;
	complete_step: number;
	completed: boolean;
	confirmed: boolean;
	confirmation_token: string;
	reset_password_token: string;
	reset_password_sent_at?: any;
	last_sign_in_ip: string;
	preferred_lang: string;
	nationality?: string;
	registration_form?: any;
	__v: number;
	parent?: Agency;
	admin_org_structures?: OrgStructure[];
	profile_picture?: string;
	name?: string;
	jssi?: string;
	can_request_job?: boolean;
	can_receive_applicant?: boolean;
	multi_factor_authentication_enabled: boolean;
	job_title?: string;
	microsoft_authentication?: MicrosoftUserAuthentication;
	employer_info?: Employer;
	is_site_manager: boolean;
	uae_pass_profile_id?: string;
	is_user_switched?: boolean;
	fixed_user?: boolean;
	employer?: {
		employer_info: Omit<Employer, 'employer_company'>;
	};
	system_type: string;
	multi_employer_enabled: boolean;
	activated?: boolean;
	address_line_1?: string;
	address_line_2?: string;
	p_o_box?: string;
	employer_company?: EmployerCompany;
	confirmation_date: Date;
	consent_withdrawal_date?: Date;
	is_delegated: boolean;
	granted_roles?: GrantedRoles;
	delegated_users?: DelegatedUser[];
	delegatee?: User;
	cvs?: Cv[];
	certificates?: Certificate[];
	gender?: DropdownListItem;
	highest_education?: DropdownListItem;
	current_country_of_residence?: DropdownListItem;
	current_city_of_residence?: DropdownListItem;
	is_internal?: boolean;
	login_source?: string;
}

export type DelegatedUser = {
	_id: string;
	user: User;
	delegation_from: string;
	not_specified: true;
};
interface GrantedRoles {
	roles: Role[];
	delegatee: User;
	delegation_from: string;
	delegation_to: string;
	not_specified: boolean;
}

export interface UsersList extends PaginatedResponse {
	docs?: User[];
}

export interface Roles {
	docs: Role[];
	totalDocs: number;
	limit: number;
}
export interface Role {
	_id: string;
	name: string;
	icon?: string;
	permissions: any;
	deleted: boolean;
	fixed: boolean;
	key?: string;
	translations: Translation;
	is_super?: boolean;
	hidden: boolean;
}

export interface FilterOptions {
	page?: number;
	email?: string;
	name?: string;
	id?: string;
	status?: FilterStatusOptions;
	sort?: string;
	fixed?: boolean;
}

export interface UserFilterOptions extends FilterOptions {
	roles?: string[];
	org_structures?: string[];
}

export enum FilterStatusOptions {
	DELETED = 'deleted',
	ALL = 'all',
	ACTIVE = 'active',
}

export interface RouteParams {
	_id: string;
}

export interface UserData {
	user: User;
	token: string;
	refresh_token: string;
	userDataSetId?: number;
}

export interface EncryptedUserData {
	user: string;
	token: string;
	refresh_token: string;
}
export interface ConsestUserPravicy {
	confirmation_date: Date;
}

export interface ConfirmedUserPravicy {
	confirmation_date: Date;
}

export interface CryptoSettings {
	_id: string;
	public_key: string;
	oaepHash: string;
	padding: number;
	algorithm: string;
	deleted: boolean;
	created_at: string;
	updated_at: string;
	__v: number;
}

export interface MicrosoftUserAuthentication {
	access_token: string;
	refresh_token: string;
	at: Date;
}

export interface UserSchedule {
	interviewers: string[];
	interview_times: string[];
	timezone: string;
	duration: number;
}

export interface UserScheduleStatus {
	interviewer: string;
	time: string;
	status: number;
}

export interface UserEventCalendar {
	interviewer: Admin;
	calendar: UserEvent[];
}

export interface UserEvent {
	start: {
		dateTime: string;
		timeZone: string;
	};
	end: {
		dateTime: string;
		timeZone: string;
	};
}

export interface UaePassUser {
	access_token: string;
	firstnameEN: string;
	lastnameEN: string;
	firstnameAR: string;
	lastnameAR: string;
	email: string;
	uuid: string;
}

export interface SignupData {
	first_name: string;
	last_name: string;
	email: string;
	password: string;
	password_confirmation: string;
	national_id?: number;
	confirmation_date: string;
}

export interface UserDelegationPayload {
	roles: string[];
	delegatee?: string;
	delegation_from: string;
	delegation_to?: string;
	not_specified: boolean;
}

export interface PermissionCategory {
	key: string;
	label: string;
	permissions: Permission[];
	icon: string;
}

export interface Permission {
	_id: string;
	name: string;
}

export interface CategoryFormGroup {
	id: string;
	checked: boolean;
	groups: CategorySectionsFormGroup[];
}

export interface CategorySectionsFormGroup {
	key: string;
	permissions: PermissionFormGroup[];
}

export interface PermissionFormGroup {
	permission: string;
	checked: boolean;
}

export interface UserGroupItem {
	_id: string;
	label: string;
	option: string;
	role: string;
}

export interface UserGroupRole {
	_id: string;
	option: string;
}

export interface UserGroup {
	_id: string;
	name: string;
	email: string;
	phone_number: string;
	profile_picture?: string;
	role?: Role;
	require_all_interviewers_to_submit_evaluation?: boolean;

	users?: UserGroupItem[];
	admins?: Admin[];
	created_at?: Date;
	deleted: boolean;
	type?: string;
}
export interface UserGroupList extends PaginatedResponse {
	docs: UserGroup[];
}

export interface CreateUserGroupPayload {
	name: string;
	role: string;
	admins: string[];
}

export interface BulkUserPayload {
	first_name?: string;
	last_name?: string;
	email?: string;
	mobile_number?: string;
	job_title?: string;
	roles?: string[];
	admin_org_structures?: string[];
	delegate_to?: string;
	delegate_roles?: string[];
	not_specified?: boolean;
	delegate_period_from?: string;
	delegate_period_to?: string;
	employee_number?: string;
}

export interface ImportUserError {
	line?: number;
	message?: string;
	msg?: string;
}
export interface InternalCandidateResponse {
	is_internal_candidate: boolean;
}
