import { apiPaths } from '@shared/api-paths';
import { IMAGE_EXTENSIONS, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ApiPaths } from '@shared/models/dropdown-values.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';

interface DropdownSchema {
	job_post: {
		[key: string]: DropdownTypeModel;
	};
	job_seeker: {
		[key: string]: DropdownTypeModel;
	};
}

export interface DropdownTypeModel {
	apiPathsObject: ApiPaths;
	headerTitle: string;
	rolePrefix: string;
	isDragAndDrop?: boolean;
	showLettersFilter?: boolean;
	defaultModal?: boolean;
	extraFields?: DynamicInput[];
	loadItem?: boolean;
	isIconCard?: boolean;
}

export const dropDownsSchema: DropdownSchema = {
	job_post: {
		'age-groups': {
			apiPathsObject: apiPaths.admin.dropdownValues.ageGroups,
			headerTitle: 'settings.dropdown_values.age_groups',
			rolePrefix: 'AGE_GROUPS',
		},
		benefits: {
			apiPathsObject: apiPaths.admin.dropdownValues.benefits,
			headerTitle: 'settings.dropdown_values.benefits',
			rolePrefix: 'BENEFITS',
			extraFields: [
				{
					key: 'icon',
					type: INPUT_BUILDER_TYPES.UPLOAD,
					label: 'settings.dropdown_values.icon',
					config: { extensions: IMAGE_EXTENSIONS, accept: 'image/*' },
				},
			],
			isIconCard: true,
		},
		certificates: {
			apiPathsObject: apiPaths.admin.dropdownValues.certificates,
			headerTitle: 'settings.dropdown_values.certificates',
			rolePrefix: 'CERTIFICATIONS',
			showLettersFilter: true,
		},
		'visa-status': {
			apiPathsObject: apiPaths.admin.dropdownValues.visaStatuses,
			headerTitle: 'settings.dropdown_values.visa_status',
			rolePrefix: 'VISA_STATUSES',
		},
		'visa-management': {
			apiPathsObject: apiPaths.admin.dropdownValues.visaManagement,
			headerTitle: 'settings.dropdown_values.visa_management',
			rolePrefix: 'VISA_MANAGEMENT',
		},
		'study-majors': {
			apiPathsObject: apiPaths.admin.dropdownValues.studyMajors,
			headerTitle: 'settings.dropdown_values.study_major',
			rolePrefix: 'STUDY_MAJORS',
		},
		skills: {
			apiPathsObject: apiPaths.admin.dropdownValues.skills,
			headerTitle: 'settings.dropdown_values.skills',
			showLettersFilter: true,
			rolePrefix: 'SKILLS',
		},
		sectors: {
			apiPathsObject: apiPaths.admin.dropdownValues.sectors,
			headerTitle: 'settings.dropdown_values.sectors',
			rolePrefix: 'SECTORS',
			extraFields: [
				{
					key: 'icon',
					type: INPUT_BUILDER_TYPES.UPLOAD,
					label: 'settings.dropdown_values.icon',
					validations: {
						exists: false,
					},
					config: { extensions: IMAGE_EXTENSIONS, accept: 'image/*' },
				},
			],
			isIconCard: true,
		},
		'notice-periods': {
			apiPathsObject: apiPaths.admin.dropdownValues.noticePeriods,
			headerTitle: 'settings.dropdown_values.notice_periods',
			rolePrefix: 'NOTICE_PERIODS',
		},
		'marital-status': {
			apiPathsObject: apiPaths.admin.dropdownValues.maritalStatuses,
			headerTitle: 'settings.dropdown_values.marital_status_v1',
			rolePrefix: 'MARITAL',
		},
		genders: {
			apiPathsObject: apiPaths.admin.dropdownValues.genders,
			headerTitle: 'settings.dropdown_values.gender',
			rolePrefix: 'GENDER',
		},
		'functional-areas': {
			apiPathsObject: apiPaths.admin.dropdownValues.functionalAreas,
			headerTitle: 'settings.dropdown_values.functional_area',
			rolePrefix: 'FUNCTIONAL_AREAS',
		},
		'experience-level': {
			apiPathsObject: apiPaths.admin.dropdownValues.experienceLevels,
			headerTitle: 'settings.dropdown_values.experience_level',
			rolePrefix: 'EXPERIENCE_LEVELS',
			isDragAndDrop: true,
		},
		'education-levels': {
			apiPathsObject: apiPaths.admin.dropdownValues.educationLevels,
			headerTitle: 'settings.dropdown_values.education_level',
			rolePrefix: 'EDUCATIONAL_LEVELS',
			isDragAndDrop: true,
		},
		departments: {
			apiPathsObject: apiPaths.admin.dropdownValues.departments,
			headerTitle: 'settings.dropdown_values.departments',
			rolePrefix: 'DEPARTMENTS',
		},
		'contract-types': {
			apiPathsObject: apiPaths.admin.dropdownValues.contract_types,
			headerTitle: 'settings.dropdown_values.contract_types',
			rolePrefix: 'ContractType',
		},
		'contract-periods': {
			apiPathsObject: apiPaths.admin.dropdownValues.contract_periods,
			headerTitle: 'settings.dropdown_values.contract_periods',
			rolePrefix: 'ContractType',
		},
		'job-types': {
			apiPathsObject: apiPaths.admin.dropdownValues.jobTypes,
			headerTitle: 'settings.dropdown_values.job_types',
			rolePrefix: 'JOB_TYPES',
		},
		languages: {
			apiPathsObject: apiPaths.admin.dropdownValues.languages,
			headerTitle: 'settings.dropdown_values.languages',
			rolePrefix: 'LANGUAGES',
		},
	},
	job_seeker: {
		'age-groups': {
			apiPathsObject: apiPaths.admin.dropdownValues.ageGroups,
			headerTitle: 'settings.dropdown_values.age_groups',
			rolePrefix: 'AGE_GROUPS',
		},
		benefits: {
			apiPathsObject: apiPaths.admin.dropdownValues.benefits,
			headerTitle: 'settings.dropdown_values.benefits',
			rolePrefix: 'BENEFITS',
		},
		certificates: {
			apiPathsObject: apiPaths.admin.dropdownValues.certificates,
			headerTitle: 'settings.dropdown_values.certificates',
			rolePrefix: 'CERTIFICATIONS',
			showLettersFilter: true,
		},
		'visa-status': {
			apiPathsObject: apiPaths.admin.dropdownValues.visaStatuses,
			headerTitle: 'settings.dropdown_values.visa_status',
			rolePrefix: 'VISA_STATUSES',
		},
		'visa-management': {
			apiPathsObject: apiPaths.admin.dropdownValues.visaManagement,
			headerTitle: 'settings.dropdown_values.visa_management',
			rolePrefix: 'VISA_MANAGEMENT',
		},
		'study-majors': {
			apiPathsObject: apiPaths.admin.dropdownValues.studyMajors,
			headerTitle: 'settings.dropdown_values.study_major',
			rolePrefix: 'STUDY_MAJORS',
		},
		skills: {
			apiPathsObject: apiPaths.admin.dropdownValues.skills,
			headerTitle: 'settings.dropdown_values.skills',
			showLettersFilter: true,
			rolePrefix: 'SKILLS',
		},
		sectors: {
			apiPathsObject: apiPaths.admin.dropdownValues.sectors,
			headerTitle: 'settings.dropdown_values.sectors',
			rolePrefix: 'SECTORS',
		},
		'notice-periods': {
			apiPathsObject: apiPaths.admin.dropdownValues.noticePeriods,
			headerTitle: 'settings.dropdown_values.notice_periods',
			rolePrefix: 'NOTICE_PERIODS',
		},
		'marital-status': {
			apiPathsObject: apiPaths.admin.dropdownValues.maritalStatuses,
			headerTitle: 'settings.dropdown_values.marital_status_v1',
			rolePrefix: 'MARITAL',
		},
		'hiring-types': {
			apiPathsObject: apiPaths.admin.dropdownValues.hiringTypes,
			headerTitle: 'settings.dropdown_values.hiring_types',
			rolePrefix: 'HIRING_TYPES',
		},
		'hiring-sources': {
			apiPathsObject: apiPaths.admin.dropdownValues.hiringSources,
			headerTitle: 'settings.dropdown_values.hiring_sources',
			rolePrefix: 'HIRING_SOURCES',
		},
		genders: {
			apiPathsObject: apiPaths.admin.dropdownValues.genders,
			headerTitle: 'settings.dropdown_values.gender',
			rolePrefix: 'GENDER',
		},
		'functional-areas': {
			apiPathsObject: apiPaths.admin.dropdownValues.functionalAreas,
			headerTitle: 'settings.dropdown_values.functional_area',
			rolePrefix: 'FUNCTIONAL_AREAS',
		},
		'experience-level': {
			apiPathsObject: apiPaths.admin.dropdownValues.experienceLevels,
			headerTitle: 'settings.dropdown_values.experience_level',
			rolePrefix: 'EXPERIENCE_LEVELS',
			isDragAndDrop: true,
		},
		'expected-salary-percentage-ranges': {
			apiPathsObject: apiPaths.admin.dropdownValues.expected_monthly_salary_percentage_ranges,
			headerTitle: 'settings.dropdown_values.expected_monthly_salary_percentage_ranges',
			rolePrefix: 'EXPECTED_MONTHLY_SALARY_PERCENTAGE_RANGES',
		},
		'education-levels': {
			apiPathsObject: apiPaths.admin.dropdownValues.educationLevels,
			headerTitle: 'settings.dropdown_values.education_level',
			rolePrefix: 'EDUCATIONAL_LEVELS',
			isDragAndDrop: true,
		},
		languages: {
			apiPathsObject: apiPaths.admin.dropdownValues.languages,
			headerTitle: 'settings.dropdown_values.languages',
			rolePrefix: 'LANGUAGES',
		},
	},
};
