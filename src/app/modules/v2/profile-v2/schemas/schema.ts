// import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, GRADES, INPUT_BUILDER_TYPES } from "@shared/constants/inputs";
// import { Schema } from "@shared/models/registration-form.model";
// import { generateDateObject } from "@shared/utilities/dates";

// export const professionalExperience: Schema = {
//     title: 'job_seeker.professional_experience',
//     fields: [{
//         key: 'sector_experience',
//         value: '',
//         label: 'job_seeker.sector_experience',
//         placeholder: 'job_seeker.select',
//         options: [],
//         type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//         validations: {
//             exists: true,
//         },
//         dropdown_values_key: DROPDOWN_VALUES.SECTORS,
//         dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
//     },
//     {
//         key: 'functional_area',
//         value: '',
//         label: 'job_seeker.functional_area',
//         placeholder: 'job_seeker.select',
//         options: [],
//         type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//         validations: {
//             exists: true,
//         },
//         dropdown_values_key: DROPDOWN_VALUES.FUNCTIONAL_AREAS

//     },
//     {
//         key: 'experience_level',
//         value: '',
//         label: 'job_seeker.experience_level',
//         placeholder: 'job_seeker.select',
//         options: [],
//         type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//         validations: {
//             exists: true,
//         },
//         dropdown_values_key: DROPDOWN_VALUES.EXPERIENCE_LEVELS

//     },
//     {
//         key: 'highest_education',
//         value: '',
//         label: 'job_seeker.highest_education',
//         placeholder: 'job_seeker.highest_education',
//         options: [],
//         type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//         validations: {
//             exists: true,
//         },
//         dropdown_values_key: DROPDOWN_VALUES.EDUCATION_LEVELS
//     },
//     {
//         key: 'current_job_type',
//         value: '',
//         label: 'job_seeker.current_job_type',
//         placeholder: 'job_seeker.current_job_type',
//         options: [],
//         type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//         validations: {
//             exists: true,
//         },
//         dropdown_values_key: DROPDOWN_VALUES.JOB_TYPES

//     }, {
//         key: 'notice_period',
//         value: '',
//         label: 'job_seeker.notice_period',
//         placeholder: 'job_seeker.notice_period',
//         options: [],
//         type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//         validations: {
//             exists: true,
//         },
//         dropdown_values_key: DROPDOWN_VALUES.NOTICE_PERIODS

//     },
//     {
//         key: 'years_of_experience',
//         value: '',
//         label: 'job_seeker.year_of_experience',
//         placeholder: 'job_seeker.please_enter_your_total_years_of_experience',
//         type: INPUT_BUILDER_TYPES.TEXT_INPUT,
//         validations: {
//             exists: true,
//             min: 0,
//         },
//     },
//     {
//         key: 'last_month_salary',
//         value: '',
//         label: 'job_seeker.last_month_salary',
//         placeholder: 'job_seeker.last_month_salary',
//         type: INPUT_BUILDER_TYPES.TEXT_INPUT,
//         validations: {
//             exists: true,
//             min: 0
//         },
//     },
//     {
//         key: 'expected_monthly_salary',
//         value: '',
//         type: INPUT_BUILDER_TYPES.TEXT_INPUT,
//         label: 'job_seeker.expected_monthly_salary',
//         placeholder: 'job_seeker.expected_monthly_salary',
//         validations: {
//             exists: true,
//             min: 0,
//         },
//     },
//     {
//         key: 'preferred_currency',
//         value: '',
//         type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//         label: 'job_seeker.preferred_currency',
//         dropdown_values_key: DROPDOWN_VALUES.CURRENCIES

//     },
//     ],
// }

// export const profile: Schema = {
//     title: 'job_seeker.personal_information',
//     fields: [
//         {
//             key: 'nationality',
//             value: '',
//             label: 'job_seeker.nationality',
//             placeholder: 'job_seeker.select',
//             options: [],
//             type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//             validations: {
//                 exists: true,
//             },
//             dropdown_values_key: DROPDOWN_VALUES.NATIONALITIES
//         },
//         {
//             key: 'marital_status',
//             value: '',
//             label: 'job_seeker.marital_status',
//             placeholder: 'job_seeker.select',
//             options: [],
//             validations: {
//                 exists: true,
//             },
//             type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//             dropdown_values_key: DROPDOWN_VALUES.MARITAL_STATUSES
//         },
//         {
//             key: 'gender',
//             value: '',
//             label: 'job_seeker.gender',
//             placeholder: 'job_seeker.select',
//             options: [],
//             validations: {
//                 exists: true,
//             },
//             type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//             dropdown_values_key: DROPDOWN_VALUES.GENDERS

//         },
//         {
//             key: 'visa_status',
//             value: '',
//             label: 'job_seeker.visa_status',
//             placeholder: 'job_seeker.select',
//             options: [],
//             validations: {
//                 exists: true,
//             },
//             type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//             dropdown_values_key: DROPDOWN_VALUES.VISA_STATUSES

//         },
//         {
//             key: 'residency_id',
//             value: '',
//             label: 'job_seeker.residency_id',
//             placeholder: 'job_seeker.residency_id',
//             validations: {
//                 exists: true,
//             },
//             type: INPUT_BUILDER_TYPES.TEXT_INPUT,

//         },
//         {
//             key: 'date_of_birth',
//             label: 'job_seeker.date_of_birth',
//             value: '',
//             validations: {
//                 exists: true,
//                 max: generateDateObject(new Date()),

//             },
//             type: INPUT_BUILDER_TYPES.DATE

//         },
//         {
//             key: 'home_address',
//             value: '',
//             label: 'job_seeker.home_address',
//             placeholder: 'job_seeker.home_address',
//             validations: {
//                 exists: true,
//             },
//             type: INPUT_BUILDER_TYPES.TEXT_INPUT,
//         },
//         {
//             key: 'driving_license',
//             value: false,
//             type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
//             label: 'job_seeker.driving_license',
//             config: {
//                 classes: 'mt-2',
//             },
//             options:[
//                 {_id:'true', option: "true", label: 'yes' },
//                 {_id:'false', option: "false", label: 'no' },
//             ]
//         },
//         {
//             key: 'country_of_issue',
//             placeholder: '',
//             label: 'job_seeker.country_of_issue',
//             type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//             validations: {
//                 exists: true
//             },
//             dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
//             dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
//         },
//         {
//             key: 'languages',
//             label: 'Languages',
//             isCard: true,
//             multiple:true,
//             type: 'composite',
//             children: [
//                 {
//                     type: 'dropdown_values',
//                     key: 'language',
//                     label: 'Language',
//                     placeholder: '',
//                     options: [],
//                     validations: {
//                         exists: true
//                     },
//                     dropdown_values_key: 'languages',
//                     dependency: [],
//                     config: {
//                         translationsPrefix: 'fields_list',
//                         isFlat: true,
//                         hideTopLabel:true
//                     }
//                 },
//                 {
//                     type: 'dropdown_list',
//                     key: 'level',
//                     label: 'Level',
//                     placeholder: '',
//                     options: [
//                         {
//                             _id: 'beginner',
//                             option: 'beginner'
//                         },
//                         {
//                             _id: 'intermediate',
//                             option: 'intermediate'
//                         },
//                         {
//                             _id: 'expert',
//                             option: 'expert'
//                         }
//                     ],
//                     validations: {
//                         exists: true
//                     },
//                     config: {
//                         hideTopLabel: true,
//                         enum: true,
//                         isFlat: true
//                     },
//                     dependency: []
//                 }
//             ],
//         },
//     ]
// }

// export const workExperience: Schema = {
//     title: 'job_seeker.work_experiences',
//     section:'work_experiences',
//     fields: [
//         {
//             key: 'work_experiences',
//             label: 'work_experiences',
//             type: 'composite',
//             multiple: true,
//             children: [
//                 {
//                     key: 'company',
//                     label: 'job_seeker.company',
//                     type: INPUT_BUILDER_TYPES.TEXT_INPUT
//                 },
//                 {
//                     key: 'job',
//                     label: 'job_seeker.job_title',
//                     type: INPUT_BUILDER_TYPES.TEXT_INPUT
//                 },
//                 {
//                     key: 'sector',
//                     label: 'job_seeker.sector',
//                     type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//                     dropdown_values_key: DROPDOWN_VALUES.SECTORS,
//                 },
//                 {
//                     key: 'country',
//                     label: 'job_seeker.country',
//                     type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//                     dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
//                 },
//                 {
//                     key: 'city',
//                     label: 'job_seeker.city',
//                     type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//                     dropdown_values_key: DROPDOWN_VALUES.CITIES,
//                 },
//                 {
//                     key: 'start_date',
//                     label: 'job_seeker.start_date',
//                     type: INPUT_BUILDER_TYPES.DATE,
//                 },
//                 {
//                     key: 'end_date',
//                     label: 'job_seeker.end_date',
//                     type: INPUT_BUILDER_TYPES.DATE,
//                 },
//                 {
//                     key: 'currently_working',
//                     label: 'job_seeker.currently_working',
//                     type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
//                 },
//                 {
//                     key: 'default',
//                     label: 'job_seeker.default',
//                     type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
//                     config: {
//                         isSwitch: true
//                     }
//                 },
//                 {
//                     key: 'roles_and_responsibilities',
//                     label: 'job_seeker.roles_and_responsibilities',
//                     type: INPUT_BUILDER_TYPES.FREE_TEXT
//                 }
//             ]
//         }
//     ],
// }

// export const summary: Schema = {
//     title: 'job_seeker.summary',
//     fields: [{
//         key: 'summary',
//         label: 'job_seeker.summary',
//         type: INPUT_BUILDER_TYPES.FREE_TEXT
//     }],
//     fullWidth: true
// }

// export const educationInformation: Schema = {
//     title: 'job_seeker.education',
//     section:'education_information',
//     fields: [
//         {
//             key: 'education_information',
//             label: 'education_information',
//             type: 'composite',
//             multiple: true,
//             children: [{
//                 key: 'country',
//                 label: 'job_seeker.country',
//                 type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//                 dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
//                 dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
//             },
//             {
//                 key: 'city',
//                 label: 'job_seeker.city',
//                 type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//                 dropdown_values_key: DROPDOWN_VALUES.CITIES,
//                 dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
//             },
//             {
//                 key: 'university_or_school',
//                 label: 'job_seeker.university_or_school',
//                 type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//                 dropdown_values_key: DROPDOWN_VALUES.UNIVERSITIES,
//                 dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
//             },
//             {
//                 key: 'field_of_study',
//                 label: 'job_seeker.field_of_study',
//                 type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//                 dropdown_values_key: DROPDOWN_VALUES.STUDY_MAJORS,
//                 dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
//             },
//             {
//                 key: 'educational_qualification',
//                 label: 'job_seeker.educational_qualification',
//                 type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//                 dropdown_values_key: DROPDOWN_VALUES.EDUCATION_LEVELS,
//                 dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
//             },
//             {
//                 key: 'grading_system',
//                 label: 'job_seeker.grading_system',
//                 type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
//                 options: GRADES.map((grade) => {
//                     return {
//                         _id: `${grade}`,
//                         option: `${grade}`
//                     }

//                 })
//             },
//             {
//                 key: 'grade',
//                 label: 'job_seeker.grade',
//                 type: INPUT_BUILDER_TYPES.TEXT_INPUT
//             },
//             {
//                 key: 'start_date',
//                 label: 'job_seeker.start_date',
//                 type: INPUT_BUILDER_TYPES.DATE
//             },
//             {
//                 key: 'end_date',
//                 label: 'job_seeker.end_date',
//                 type: INPUT_BUILDER_TYPES.DATE
//             },
//             {
//                 key: 'currently_studying',
//                 label: 'job_seeker.currently_studying',
//                 type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES
//             },]
//         }

//     ],
//     customView:{
//         title:'university_or_school',
//         fields:[
//             {fields:['currently_studying']},
//             {fields:['start_date','end_date'],separator:'-'},
//             {fields:['grade', 'grading_system'],separator:'/'},
//             {fields:['educational_qualification']},
//             {fields:['field_of_study']},
//             {fields:['city','country'],separator:','}
//         ],
//     },
// }

// export const certificate: Schema = {
//     title: "job_seeker.certificates",
//     fields: [

//     ]
// }

// export const tags: Schema = {
//     title: "job_seeker.tags",
//     fields: [{
//         key: 'tags',
//         label: 'job_seeker.tags_label',
//         value: '',
//         placeholder: 'job_seeker.tags_placeholder',
//         validations: {
//             exists: true,
//         },
//         config: {
//             multiple: true,
//         },
//         type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
//     }],
// }
