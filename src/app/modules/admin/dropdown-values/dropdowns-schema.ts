import { apiPaths } from '@shared/api-paths';
import { CONTROLLER_TYPES, IMAGE_EXTENSIONS, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { COLORS, ENABLE_SHARE_WTIH_CLIENT_KEY } from '@shared/constants/website-settings';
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
	showLettersFilter?: boolean;
	defaultModal?: boolean;
	extraFields?: DynamicInput[];
	loadItem?: boolean;
	schemaConfig?: { dependsOnWebsiteSettingKey?: string; isIconCard?: boolean; isDragAndDrop?: boolean };
}

const {
	ageGroups,
	benefits,
	certificates,
	visaStatuses,
	visaManagement,
	studyMajors,
	sectors,
	noticePeriods,
	maritalStatuses,
	genders,
	functionalAreas,
	experienceLevels,
	departments,
	contract_types,
	contract_periods,
	jobTypes,
	languages,
	expected_monthly_salary_percentage_ranges,
	educationLevels,
	hiringSources,
	skills,
	hiringTypes,
	company,
} = apiPaths.admin.dropdownValues;

//TODO: Prevent duplication , used in other place
const primaryColor = getComputedStyle(document.documentElement).getPropertyValue(COLORS.primary);
const seconderyColor = getComputedStyle(document.documentElement).getPropertyValue(COLORS.secondary);
const headingsColor = getComputedStyle(document.documentElement).getPropertyValue(COLORS.headings);
const bodyColor = getComputedStyle(document.documentElement).getPropertyValue(COLORS.bodyColor);

export const dropDownsSchema: DropdownSchema = {
	job_post: {
		companies: {
			apiPathsObject: company,
			headerTitle: 'settings.dropdown_values.company',
			rolePrefix: 'COMPANY',
			extraFields: [
				{
					key: 'logo',
					type: INPUT_BUILDER_TYPES.UPLOAD,
					label: 'settings.dropdown_values.logo',
					config: {
						extensions: IMAGE_EXTENSIONS,
						accept: 'image/*',
						hideTopLabel: true,
						showPreviewContainer: true,
						fileUploadType: 'with-button',
					},
					validations: {
						exists: true,
					},
				},
				{
					key: 'primary_color',
					type: CONTROLLER_TYPES.COLOR_PICKER,
					label: 'settings.dropdown_values.company_colors.heading_background',
					value: primaryColor,
				},
				{
					key: 'secondary_color',
					type: CONTROLLER_TYPES.COLOR_PICKER,
					label: 'settings.dropdown_values.company_colors.content_background_color',
					value: seconderyColor,
				},
				{
					key: 'text_color',
					type: CONTROLLER_TYPES.COLOR_PICKER,
					label: 'settings.dropdown_values.company_colors.content_color',
					value: headingsColor,
				},
				{
					key: 'heading_color',
					type: CONTROLLER_TYPES.COLOR_PICKER,
					label: 'settings.dropdown_values.company_colors.heading_color',
					value: bodyColor,
				},
			],
			schemaConfig: { dependsOnWebsiteSettingKey: ENABLE_SHARE_WTIH_CLIENT_KEY },
		},
		'age-groups': {
			apiPathsObject: ageGroups,
			headerTitle: 'settings.dropdown_values.age_groups',
			rolePrefix: 'AGE_GROUPS',
		},
		benefits: {
			apiPathsObject: benefits,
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
			schemaConfig: { isIconCard: true },
		},
		certificates: {
			apiPathsObject: certificates,
			headerTitle: 'settings.dropdown_values.certificates',
			rolePrefix: 'CERTIFICATIONS',
			showLettersFilter: true,
		},
		'visa-status': {
			apiPathsObject: visaStatuses,
			headerTitle: 'settings.dropdown_values.visa_status',
			rolePrefix: 'VISA_STATUSES',
		},
		'visa-management': {
			apiPathsObject: visaManagement,
			headerTitle: 'settings.dropdown_values.visa_management',
			rolePrefix: 'VISA_MANAGEMENT',
		},
		'study-majors': {
			apiPathsObject: studyMajors,
			headerTitle: 'settings.dropdown_values.study_major',
			rolePrefix: 'STUDY_MAJORS',
		},
		skills: {
			apiPathsObject: skills,
			headerTitle: 'settings.dropdown_values.skills',
			showLettersFilter: true,
			rolePrefix: 'SKILLS',
		},
		sectors: {
			apiPathsObject: sectors,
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
			schemaConfig: { isIconCard: true },
		},
		'notice-periods': {
			apiPathsObject: noticePeriods,
			headerTitle: 'settings.dropdown_values.notice_periods',
			rolePrefix: 'NOTICE_PERIODS',
		},
		'marital-status': {
			apiPathsObject: maritalStatuses,
			headerTitle: 'settings.dropdown_values.marital_status_v1',
			rolePrefix: 'MARITAL',
		},
		genders: {
			apiPathsObject: genders,
			headerTitle: 'settings.dropdown_values.gender',
			rolePrefix: 'GENDER',
		},
		'functional-areas': {
			apiPathsObject: functionalAreas,
			headerTitle: 'settings.dropdown_values.functional_area',
			rolePrefix: 'FUNCTIONAL_AREAS',
		},
		'experience-level': {
			apiPathsObject: experienceLevels,
			headerTitle: 'settings.dropdown_values.experience_level',
			rolePrefix: 'EXPERIENCE_LEVELS',
			schemaConfig: { isDragAndDrop: true },
		},
		'education-levels': {
			apiPathsObject: educationLevels,
			headerTitle: 'settings.dropdown_values.education_level',
			rolePrefix: 'EDUCATIONAL_LEVELS',
			schemaConfig: { isDragAndDrop: true },
		},
		departments: {
			apiPathsObject: departments,
			headerTitle: 'settings.dropdown_values.departments',
			rolePrefix: 'DEPARTMENTS',
		},
		'contract-types': {
			apiPathsObject: contract_types,
			headerTitle: 'settings.dropdown_values.contract_types',
			rolePrefix: 'ContractType',
		},
		'contract-periods': {
			apiPathsObject: contract_periods,
			headerTitle: 'settings.dropdown_values.contract_periods',
			rolePrefix: 'ContractType',
		},
		'job-types': {
			apiPathsObject: jobTypes,
			headerTitle: 'settings.dropdown_values.job_types',
			rolePrefix: 'JOB_TYPES',
		},
		languages: {
			apiPathsObject: languages,
			headerTitle: 'settings.dropdown_values.languages',
			rolePrefix: 'LANGUAGES',
		},
	},
	job_seeker: {
		'age-groups': {
			apiPathsObject: ageGroups,
			headerTitle: 'settings.dropdown_values.age_groups',
			rolePrefix: 'AGE_GROUPS',
		},
		benefits: {
			apiPathsObject: benefits,
			headerTitle: 'settings.dropdown_values.benefits',
			rolePrefix: 'BENEFITS',
		},
		certificates: {
			apiPathsObject: certificates,
			headerTitle: 'settings.dropdown_values.certificates',
			rolePrefix: 'CERTIFICATIONS',
			showLettersFilter: true,
		},
		'visa-status': {
			apiPathsObject: visaStatuses,
			headerTitle: 'settings.dropdown_values.visa_status',
			rolePrefix: 'VISA_STATUSES',
		},
		'visa-management': {
			apiPathsObject: visaManagement,
			headerTitle: 'settings.dropdown_values.visa_management',
			rolePrefix: 'VISA_MANAGEMENT',
		},
		'study-majors': {
			apiPathsObject: studyMajors,
			headerTitle: 'settings.dropdown_values.study_major',
			rolePrefix: 'STUDY_MAJORS',
		},
		skills: {
			apiPathsObject: skills,
			headerTitle: 'settings.dropdown_values.skills',
			showLettersFilter: true,
			rolePrefix: 'SKILLS',
		},
		sectors: {
			apiPathsObject: sectors,
			headerTitle: 'settings.dropdown_values.sectors',
			rolePrefix: 'SECTORS',
		},
		'notice-periods': {
			apiPathsObject: noticePeriods,
			headerTitle: 'settings.dropdown_values.notice_periods',
			rolePrefix: 'NOTICE_PERIODS',
		},
		'marital-status': {
			apiPathsObject: maritalStatuses,
			headerTitle: 'settings.dropdown_values.marital_status_v1',
			rolePrefix: 'MARITAL',
		},
		'hiring-types': {
			apiPathsObject: hiringTypes,
			headerTitle: 'settings.dropdown_values.hiring_types',
			rolePrefix: 'HIRING_TYPES',
		},
		'hiring-sources': {
			apiPathsObject: hiringSources,
			headerTitle: 'settings.dropdown_values.hiring_sources',
			rolePrefix: 'HIRING_SOURCES',
		},
		genders: {
			apiPathsObject: genders,
			headerTitle: 'settings.dropdown_values.gender',
			rolePrefix: 'GENDER',
		},
		'functional-areas': {
			apiPathsObject: functionalAreas,
			headerTitle: 'settings.dropdown_values.functional_area',
			rolePrefix: 'FUNCTIONAL_AREAS',
		},
		'experience-level': {
			apiPathsObject: experienceLevels,
			headerTitle: 'settings.dropdown_values.experience_level',
			rolePrefix: 'EXPERIENCE_LEVELS',
			schemaConfig: { isDragAndDrop: true },
		},
		'expected-salary-percentage-ranges': {
			apiPathsObject: expected_monthly_salary_percentage_ranges,
			headerTitle: 'settings.dropdown_values.expected_monthly_salary_percentage_ranges',
			rolePrefix: 'EXPECTED_MONTHLY_SALARY_PERCENTAGE_RANGES',
		},
		'education-levels': {
			apiPathsObject: educationLevels,
			headerTitle: 'settings.dropdown_values.education_level',
			rolePrefix: 'EDUCATIONAL_LEVELS',
			schemaConfig: { isDragAndDrop: true },
		},
		languages: {
			apiPathsObject: languages,
			headerTitle: 'settings.dropdown_values.languages',
			rolePrefix: 'LANGUAGES',
		},
	},
};
