import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { AcceptProfileModalComponent } from '@shared/components/accept-profile-modal/accept-profile-modal.component';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { COMPOSITE } from '@shared/constants/general';
import {
	DROPDOWN_VALUES,
	DROPDOWN_VALUES_SECTION_TYPES,
	GRADES,
	INPUT_BUILDER_TYPES,
	PDF_EXTENSIONS,
} from '@shared/constants/inputs';
import { Applicant } from '@shared/models/applicant';
import { DropdownItem } from '@shared/models/dropdown-list-item.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Profile } from '@shared/models/profile.model';
import { PublicAction } from '@shared/models/public-action-modal';
import {
	Schema,
	RegistrationForm,
	RegistrationFormStep,
	RegistrationFormSection,
} from '@shared/models/registration-form.model';
import { Tag } from '@shared/models/tag.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { AgePipe } from '@shared/pipes/age.pipe';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { generateDateObject } from '@shared/utilities/dates';
import { downloadFile } from '@shared/utilities/download-file';
import { ApplicationDetailService } from 'src/app/modules/admin/talent-acquisition/application-page/application-detail.service';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { TagsService } from 'src/app/modules/job-seeker/profile/profile-components/tags/services/tags.service';
import { ProfileService } from 'src/app/modules/job-seeker/profile/services/profile.service';

@Component({
	selector: 'hyr-profile-v2',
	templateUrl: './profile-v2.component.html',
	styleUrls: ['./profile-v2.component.scss'],
})
export class ProfileV2Component implements OnInit {
	@Input() extendedFields: any = {};
	profile!: Profile;
	customSections: Schema[] = [];
	applicantObject!: Applicant;
	isLoading = false;
	canEdit = false;
	tag: DynamicInput = {
		key: 'tags',
		label: 'job_seeker.tags_label',
		value: '',
		placeholder: 'job_seeker.tags_placeholder',
		validations: {
			exists: true,
		},
		config: {
			isSearchable: true,
			addTag: true,
			multiple: true,
		},
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
	};
	schemaUtils = {
		apiCalls: {
			professionalInformation: (data: any) =>
				this.profileService.submitProfessionalInformation(data).subscribe(
					result => {
						console.log(result);
						this.showToastMessage('professional_information');
						this.modalService.dismissAll();
						this.loadProfileData();
						this.isLoading = false;
					},
					() => {
						this.isLoading = false;
					},
				),
			personalInformation: (data: any) =>
				this.profileService.submitPersonalInformation(data).subscribe(
					result => {
						console.log(result);
						this.showToastMessage('personal_information');
						this.modalService.dismissAll();
						this.loadProfileData();
						this.isLoading = false;
					},
					() => {
						this.isLoading = false;
					},
				),

			workExperiences: (data: any) => {
				this.profileService.submitWorkExperiences(data).subscribe(
					result => {
						console.log(result);
						this.showToastMessage('work_experiences');
						this.modalService.dismissAll();
						this.loadProfileData();
						this.isLoading = false;
					},
					() => {
						this.isLoading = false;
					},
				);
			},
			education: (data: any) => {
				this.profileService.submitEducation(data).subscribe(
					result => {
						console.log(result);
						this.showToastMessage('education');
						this.modalService.dismissAll();
						this.loadProfileData();
						this.isLoading = false;
					},
					() => {
						console.log('test');
						this.isLoading = false;
						this.ref.detectChanges();
					},
				);
			},
			certificates: (data: any) => {
				this.profileService.submitCertificates(data).subscribe(
					result => {
						console.log(result);
						this.showToastMessage('certificates');
						this.modalService.dismissAll();
						this.loadProfileData();
						this.isLoading = false;
					},
					() => {
						this.isLoading = false;
					},
				);
			},
			tags: (data: any) => {
				this.profileService.submitTags(data).subscribe(
					result => {
						console.log(result);
						this.showToastMessage('tags');
						this.modalService.dismissAll();
						this.loadProfileData();
						this.isLoading = false;
					},
					() => {
						this.isLoading = false;
					},
				);
			},
			summary: (data: any) => {
				//TODO:: to be implemented
				this.profileService.updateCustomField(data).subscribe(
					result => {
						console.log(result);
						this.showToastMessage('other_information');
						this.modalService.dismissAll();
						this.loadProfileData();
						this.isLoading = false;
					},
					() => {
						this.isLoading = false;
					},
				);
			},
			customSection: (data: any) => {
				this.profileService.updateCustomField(data).subscribe(
					result => {
						console.log(result);
						this.showToastMessage('other_information');
						this.modalService.dismissAll();
						this.loadProfileData();
						this.isLoading = false;
					},
					() => {
						this.isLoading = false;
					},
				);
			},
		},
		pipe: {
			age: (data: string) => this.agePipe.transform(data),
			date: (data: Date) => (data ? this.localizedDate.transform(data, 'mediumDate') : 'others.not_found'),
			language: (langs: [any]) => {
				let text = '';
				langs?.forEach((lang: any, index: number) => {
					text +=
						(index ? ', ' : '') +
						(lang?.language?.translations?.[this.currentUser.getCurrentLanguage().toUpperCase()]
							?.job_seeker || lang?.language?.job_seeker) +
						' (' +
						this.translateService.instant('job_seeker.' + lang.level) +
						')';
				});
				return text || 'others.not_found';
			},
			text: (data: any) => {
				return (
					data?.translations?.[this.currentUser.getCurrentLanguage().toUpperCase()]?.job_seeker ||
					data?.translations?.[this.currentUser.getCurrentLanguage().toUpperCase()]?.name ||
					data?.name ||
					data ||
					'others.not_found'
				);
			},
			booleanType: (data: boolean) => {
				return data
					? this.translateService.instant('job_seeker.yes')
					: this.translateService.instant('job_seeker.no');
			},
			rolesAndResponsibilities: (rolesAndResponsibilities: string[]) => {
				if (rolesAndResponsibilities.length === 1) {
					rolesAndResponsibilities[0] = rolesAndResponsibilities[0].replace(/^\s+|\s+$/g, '');
					return rolesAndResponsibilities[0].split('\n');
				}
				return 'others.not_found';
			},
		},
	};
	schema: Schema[] = [
		{
			title: 'job_seeker.professional_experience',
			fields: [
				{
					key: 'sector_experience',
					value: '',
					label: 'job_seeker.sector_experience',
					placeholder: 'job_seeker.select',
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					validations: {
						exists: true,
					},
					dropdown_values_key: DROPDOWN_VALUES.SECTORS,
					dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'functional_area',
					value: '',
					label: 'job_seeker.functional_area',
					placeholder: 'job_seeker.select',
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					validations: {
						exists: true,
					},
					dropdown_values_key: DROPDOWN_VALUES.FUNCTIONAL_AREAS,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'experience_level',
					value: '',
					label: 'job_seeker.experience_level',
					placeholder: 'job_seeker.select',
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					validations: {
						exists: true,
					},
					dropdown_values_key: DROPDOWN_VALUES.EXPERIENCE_LEVELS,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'highest_education',
					value: '',
					label: 'job_seeker.highest_education',
					placeholder: 'job_seeker.highest_education',
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					validations: {
						exists: true,
					},
					dropdown_values_key: DROPDOWN_VALUES.EDUCATION_LEVELS,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'current_job_type',
					value: '',
					label: 'job_seeker.current_job_type',
					placeholder: 'job_seeker.current_job_type',
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					validations: {
						exists: true,
					},
					dropdown_values_key: DROPDOWN_VALUES.JOB_TYPES,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'notice_period',
					value: '',
					label: 'job_seeker.notice_period',
					placeholder: 'job_seeker.notice_period',
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					validations: {
						exists: true,
					},
					dropdown_values_key: DROPDOWN_VALUES.NOTICE_PERIODS,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'years_of_experience',
					value: '',
					label: 'job_seeker.year_of_experience',
					placeholder: 'job_seeker.please_enter_your_total_years_of_experience',
					type: INPUT_BUILDER_TYPES.TEXT_INPUT,
					validations: {
						exists: true,
						min: 0,
					},
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'last_month_salary',
					value: '',
					label: 'job_seeker.last_month_salary',
					placeholder: 'job_seeker.last_month_salary',
					type: INPUT_BUILDER_TYPES.TEXT_INPUT,
					validations: {
						exists: true,
						min: 0,
					},
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'expected_monthly_salary',
					value: '',
					type: INPUT_BUILDER_TYPES.TEXT_INPUT,
					label: 'job_seeker.expected_monthly_salary',
					placeholder: 'job_seeker.expected_monthly_salary',
					validations: {
						exists: true,
						min: 0,
					},
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'preferred_currency',
					value: '',
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					label: 'job_seeker.preferred_currency',
					dropdown_values_key: DROPDOWN_VALUES.CURRENCIES,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
			],
			apiCall: (data: any) => this.schemaUtils.apiCalls?.professionalInformation(data),
		},
		{
			title: 'job_seeker.personal_information',
			fields: [
				{
					key: 'nationality',
					value: '',
					label: 'job_seeker.nationality',
					placeholder: 'job_seeker.select',
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					validations: {
						exists: true,
					},
					dropdown_values_key: DROPDOWN_VALUES.NATIONALITIES,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'marital_status',
					value: '',
					label: 'job_seeker.marital_status',
					placeholder: 'job_seeker.select',
					options: [],
					validations: {
						exists: true,
					},
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					dropdown_values_key: DROPDOWN_VALUES.MARITAL_STATUSES,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'gender',
					value: '',
					label: 'job_seeker.gender',
					placeholder: 'job_seeker.select',
					options: [],
					validations: {
						exists: true,
					},
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					dropdown_values_key: DROPDOWN_VALUES.GENDERS,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'visa_status',
					value: '',
					label: 'job_seeker.visa_status',
					placeholder: 'job_seeker.select',
					options: [],
					validations: {
						exists: true,
					},
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					dropdown_values_key: DROPDOWN_VALUES.VISA_STATUSES,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'residency_id',
					value: '',
					label: 'job_seeker.residency_id',
					placeholder: 'job_seeker.residency_id',
					validations: {
						exists: true,
					},
					type: INPUT_BUILDER_TYPES.TEXT_INPUT,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'date_of_birth',
					label: 'job_seeker.date_of_birth',
					value: '',
					validations: {
						exists: true,
						max: generateDateObject(new Date()),
					},
					type: INPUT_BUILDER_TYPES.DATE,
					formatter: (data: any) => this.schemaUtils.pipe.date(data),
				},
				{
					key: 'home_address',
					value: '',
					label: 'job_seeker.home_address',
					placeholder: 'job_seeker.home_address',
					validations: {
						exists: true,
					},
					type: INPUT_BUILDER_TYPES.TEXT_INPUT,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'driving_license',
					value: false,
					type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
					label: 'job_seeker.driving_license',
					config: {
						classes: 'mt-2',
					},
					options: [
						{ _id: 'true', option: 'true', label: 'fields_list.true' },
						{ _id: 'false', option: 'false', label: 'fields_list.false' },
					],
					formatter: (data: any) => this.schemaUtils.pipe.booleanType(data),
				},
				{
					key: 'country_of_issue',
					placeholder: '',
					label: 'job_seeker.country_of_issue',
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					validations: {
						exists: true,
					},
					dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
					dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'languages',
					label: 'languages',
					isCard: true,
					multiple: true,
					type: 'composite',
					config: {
						translationsPrefix: 'fields_list',
					},
					formatter: (data: any) => this.schemaUtils.pipe.language(data),
					children: [
						{
							type: 'dropdown_values',
							key: 'language',
							label: 'language',
							placeholder: '',
							options: [],
							validations: {
								exists: true,
							},
							dropdown_values_key: 'languages',
							dependency: [],
							config: {
								translationsPrefix: 'fields_list',
								isFlat: true,
								hideTopLabel: true,
							},
						},
						{
							type: 'dropdown_list',
							key: 'level',
							label: 'level',
							placeholder: '',
							options: [
								{
									_id: 'beginner',
									option: 'beginner',
								},
								{
									_id: 'intermediate',
									option: 'intermediate',
								},
								{
									_id: 'expert',
									option: 'expert',
								},
							],
							validations: {
								exists: true,
							},
							config: {
								hideTopLabel: true,
								enum: true,
								isFlat: true,
								translationsPrefix: 'fields_list',
							},
							dependency: [],
						},
					],
				},
				{
					key: 'employee_email',
					type: INPUT_BUILDER_TYPES.TEXT_INPUT,
					label: 'job_seeker.second_email',
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'middle_name',
					label: 'job_seeker.middle_name',
					type: INPUT_BUILDER_TYPES.TEXT_INPUT,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'second_nationality',
					label: 'job_seeker.second_nationality',
					placeholder: 'others.shared.select.placeholder',
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					validations: {
						exists: false,
					},
					options: [],
					dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
					dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'home_number',
					label: 'job_seeker.home_number',
					type: INPUT_BUILDER_TYPES.PHONE,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'national_security_id',
					label: 'job_seeker.national_security_id',
					type: INPUT_BUILDER_TYPES.TEXT_INPUT,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				{
					key: 'joining_date',
					label: 'job_seeker.joining_date',
					type: INPUT_BUILDER_TYPES.DATE,
					formatter: (data: any) => this.schemaUtils.pipe.date(data),
					config: {
						defaultEmpty: true,
					},
				},
			],
			apiCall: (data: any) => this.schemaUtils.apiCalls?.personalInformation(data),
		},
		{
			title: 'job_seeker.work_experiences',
			section: 'work_experiences',
			fields: [
				{
					key: 'work_experiences',
					label: 'work_experiences',
					type: 'composite',
					multiple: true,
					children: [
						{
							key: 'company',
							label: 'job_seeker.company',
							type: INPUT_BUILDER_TYPES.TEXT_INPUT,
							formatter: (data: any) => this.schemaUtils.pipe.text(data),
						},
						{
							key: 'job',
							label: 'job_seeker.job_title',
							type: INPUT_BUILDER_TYPES.TEXT_INPUT,
							formatter: (data: any) => this.schemaUtils.pipe.text(data),
						},
						{
							key: 'sector',
							label: 'job_seeker.sector',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.SECTORS,
							formatter: (data: any) => this.schemaUtils.pipe.text(data),
						},
						{
							key: 'country',
							label: 'job_seeker.country',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
							formatter: (data: any) => this.schemaUtils.pipe.text(data),
						},
						{
							key: 'city',
							label: 'job_seeker.city',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.CITIES,
							formatter: (data: any) => this.schemaUtils.pipe.text(data),
						},
						{
							key: 'start_date',
							label: 'job_seeker.start_date',
							type: INPUT_BUILDER_TYPES.DATE,
							formatter: (data: any) => this.schemaUtils.pipe.date(data),
						},
						{
							key: 'end_date',
							label: 'job_seeker.end_date',
							type: INPUT_BUILDER_TYPES.DATE,
							formatter: (data: any) => this.schemaUtils.pipe.date(data),
						},
						{
							key: 'currently_working',
							label: 'job_seeker.currently_working',
							type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
							value: 'false',
							validations: {
								exists: false,
								isFloat: false,
								isEmail: false,
								isBoolean: true,
							},
							options: [
								{ _id: 'true', option: 'true', label: 'fields_list.true' },
								{ _id: 'false', option: 'false', label: 'fields_list.false' },
							],
							formatter: (data: any) => this.schemaUtils.pipe.booleanType(data),
						},
						{
							key: 'default',
							label: 'job_seeker.default',
							type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
							value: false,
							config: {
								isSwitch: true,
							},
							options: [
								{ _id: 'true', option: 'true', label: 'fields_list.true' },
								{ _id: 'false', option: 'false', label: 'fields_list.false' },
							],
							formatter: (data: any) => this.schemaUtils.pipe.booleanType(data),
						},
						{
							key: 'roles_and_responsibilities',
							label: 'job_seeker.roles_and_responsibilities',
							type: INPUT_BUILDER_TYPES.FREE_TEXT,
						},
						{
							key: 'project_field',
							label: 'job_seeker.project_field',
							placeholder: 'others.shared.select.placeholder',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							validations: {
								exists: false,
							},
							options: [],
							formatter: (data: any) => this.schemaUtils.pipe.text(data),
							dropdown_values_key: DROPDOWN_VALUES.PROJECT_FIELD,
							dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
						},
						{
							key: 'project_sub_field',
							label: 'job_seeker.project_subfield',
							placeholder: 'others.shared.select.placeholder',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							validations: {
								exists: false,
							},
							options: [],
							formatter: (data: any) => this.schemaUtils.pipe.text(data),

							dropdown_values_key: DROPDOWN_VALUES.PROJECT_SUBFIELD,
							dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
						},
						{
							key: 'project_product',
							label: 'job_seeker.project_product',
							placeholder: 'others.shared.select.placeholder',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							validations: {
								exists: false,
							},
							formatter: (data: any) => this.schemaUtils.pipe.text(data),

							options: [],
							dropdown_values_key: DROPDOWN_VALUES.PRODUCT,
							dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
						},
						{
							key: 'remark',
							label: 'job_seeker.remark',
							type: INPUT_BUILDER_TYPES.FREE_TEXT,
							validations: {
								exists: false,
							},
							formatter: (data: any) => this.schemaUtils.pipe.text(data),
						},
					],
				},
			],
			customView: {
				mainTitle: { title: 'job', formatter: (data: any) => this.schemaUtils.pipe.text(data) },
				fields: [
					{ fields: ['company'], formatter: (data: any) => this.schemaUtils.pipe.text(data) },
					{ fields: ['sector'], formatter: (data: any) => this.schemaUtils.pipe.text(data) },
					{
						fields: ['country', 'city'],
						separator: ',',
						withSpacing: 'mr-1',
						formatter: (data: any) => this.schemaUtils.pipe.text(data),
					},
					{
						fields: ['start_date', 'end_date'],
						separator: '-',
						withSpacing: 'mx-1',
						formatter: (data: any) => this.schemaUtils.pipe.date(data),
					},
					{
						fields: ['currently_working'],
						title: 'job_seeker.currently_working',
						formatter: (data: any) => this.schemaUtils.pipe.booleanType(data),
					},
					{
						fields: ['default'],
						title: 'job_seeker.default',
						formatter: (data: any) => this.schemaUtils.pipe.booleanType(data),
					},
					{
						fields: ['roles_and_responsibilities'],
						formatter: (data: any) => this.schemaUtils.pipe.rolesAndResponsibilities(data),
						isList: true,
					},
				],
			},
			apiCall: (data: any) => this.schemaUtils.apiCalls.workExperiences(data),
		},
		{
			title: 'job_seeker.summary',
			fields: [
				{
					key: 'summary',
					label: 'job_seeker.summary',
					type: INPUT_BUILDER_TYPES.FREE_TEXT,
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
			],
			fullWidth: true,
			apiCall: (data: any) => this.schemaUtils.apiCalls.summary(data),
		},
		{
			title: 'job_seeker.education',
			section: 'education_information',
			fields: [
				{
					key: 'education_information',
					label: 'education_information',
					type: 'composite',
					multiple: true,
					children: [
						{
							key: 'country',
							label: 'job_seeker.country',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
							dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
						},
						{
							key: 'city',
							label: 'job_seeker.city',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.CITIES,
							dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
						},
						{
							key: 'university_or_school',
							label: 'job_seeker.university_or_school',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.UNIVERSITIES,
							dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
						},
						{
							key: 'field_of_study',
							label: 'job_seeker.field_of_study',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.STUDY_MAJORS,
							dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
						},
						{
							key: 'educational_qualification',
							label: 'job_seeker.educational_qualification',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.EDUCATION_LEVELS,
							dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
						},
						{
							key: 'grading_system',
							label: 'job_seeker.grading_system',
							type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
							options: GRADES.map(grade => {
								return {
									_id: `${grade}`,
									option: `${grade}`,
								};
							}),
						},
						{
							key: 'grade',
							label: 'job_seeker.grade',
							type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						},
						{
							key: 'start_date',
							label: 'job_seeker.start_date',
							type: INPUT_BUILDER_TYPES.DATE,
						},
						{
							key: 'end_date',
							label: 'job_seeker.end_date',
							type: INPUT_BUILDER_TYPES.DATE,
						},
						{
							key: 'currently_studying',
							label: 'job_seeker.currently_studying',
							type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
							validations: {
								exists: false,
								isFloat: false,
								isEmail: false,
								isBoolean: true,
							},
							options: [
								{ _id: 'true', option: 'true', label: 'fields_list.true' },
								{ _id: 'false', option: 'false', label: 'fields_list.false' },
							],
						},
					],
				},
			],
			customView: {
				mainTitle: {
					title: 'university_or_school',
					formatter: (data: any) => this.schemaUtils.pipe.text(data),
				},
				fields: [
					{
						fields: ['currently_studying'],
						title: 'job_seeker.currently_studying',
						formatter: (data: any) => this.schemaUtils.pipe.booleanType(data),
					},
					{
						fields: ['start_date', 'end_date'],
						separator: '-',
						withSpacing: 'mx-2',
						formatter: (data: any) => this.schemaUtils.pipe.date(data),
					},
					{
						title: 'job_seeker.grading_system',
						fields: ['grade', 'grading_system'],
						separator: '/',
						formatter: (data: any) => this.schemaUtils.pipe.text(data),
					},
					{
						fields: ['educational_qualification'],
						formatter: (data: any) => this.schemaUtils.pipe.text(data),
					},
					{ fields: ['field_of_study'], formatter: (data: any) => this.schemaUtils.pipe.text(data) },
					{
						fields: ['city', 'country'],
						separator: ',',
						withSpacing: 'mr-1',
						formatter: (data: any) => this.schemaUtils.pipe.text(data),
					},
				],
			},
			apiCall: (data: any) => this.schemaUtils?.apiCalls?.education(data),
		},
		{
			title: 'job_seeker.certificates',
			section: 'certificates',
			fields: [
				{
					key: 'certificates',
					label: 'Certificates',
					type: 'composite',
					multiple: true,
					children: [
						{
							key: 'start_date',
							label: 'job_seeker.start_date',
							value: '',
							type: 'date',
							validations: {
								exists: true,
							},
						},
						{
							key: 'end_date',
							label: 'job_seeker.end_date',
							value: '',
							type: INPUT_BUILDER_TYPES.DATE,
							validations: {
								exists: true,
							},
						},

						{
							key: 'certificate',
							type: INPUT_BUILDER_TYPES.TEXT_INPUT,
							label: 'job_seeker.certificate',
							validations: { exists: true },
						},
						{
							key: 'institute_name',
							type: INPUT_BUILDER_TYPES.TEXT_INPUT,
							label: 'job_seeker.institute_name',
							validations: { exists: true },
						},

						{
							key: 'document',
							label: '',
							value: '',
							type: INPUT_BUILDER_TYPES.UPLOAD,
							config: {
								hideTopLabel: true,
								showPreviewContainer: true,
								accept: '.pdf',
								extensions: PDF_EXTENSIONS,
								icon: 'upload_file',
							},
							validations: { exists: true },
						},
					],
				},
			],
			apiCall: (data: any) => this.schemaUtils?.apiCalls?.certificates(data),
			customView: {
				mainTitle: { title: 'certificate', formatter: (data: any) => this.schemaUtils.pipe.text(data) },
				fields: [
					{ fields: ['institute_name'], formatter: (data: any) => this.schemaUtils.pipe.text(data) },
					{
						fields: ['start_date', 'end_date'],
						separator: '-',
						withSpacing: 'mx-1',
						formatter: (data: any) => this.schemaUtils.pipe.date(data),
					},
				],
				actionButton: {
					icon: 'ri-eye-line',
					label: 'job_seeker.view_certificate',
					action: (fileKey: string) =>
						downloadFile(
							apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey)),
							fileKey,
						),
				},
			},
		},
		{
			title: 'job_seeker.tags',
			section: 'tags',
			fields: [],
			apiCall: (data: any) => this.schemaUtils.apiCalls.tags(data),
			fullWidth: true,
		},
	];
	applicationId?: string;
	action?: string;
	approver?: any;
	websiteSettings!: WebsiteSettings;

	constructor(
		private route: ActivatedRoute,
		private candidateSearchService: CandidateSearchService,
		public modalService: NgbModal,
		public talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private profileService: ProfileService,
		private websiteSettingsService: WebsiteSettingsService,
		private applicationDetailService: ApplicationDetailService,
		private tagsService: TagsService,
		private agePipe: AgePipe,
		private localizedDate: LocalizedDatePipe,
		private ref: ChangeDetectorRef,
		private translateService: TranslateService,
		private currentUser: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.addTagOptions();
		const id = this.route.snapshot.params.id;
		this.applicationId = this.route.snapshot.queryParams.application;
		this.action = this.route.snapshot.queryParams.action;
		if (id) {
			this.loadCandidateData(id);
		} else {
			this.loadProfileData();
		}
		if (this.action) {
			this.loadActionDetails();
		}
		this.loadWebsiteSettings();
	}

	loadWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(websiteSettings => {
			this.websiteSettings = websiteSettings;
		});
	}

	loadProfileData = (): void => {
		this.profileService.profile().subscribe((data: Profile) => {
			Object.keys(data.custom_fields).forEach(key => {
				const customFieldValue = data.custom_fields[key];
				// If field value is array and first item contains job_seeker, then its a multi dropdown list
				if (Array.isArray(customFieldValue) && customFieldValue.length && customFieldValue[0].job_seeker) {
					data[key] = customFieldValue.map((fieldValueItem: DropdownItem) => fieldValueItem._id);
				}
			});
			this.profile = { ...JSON.parse(JSON.stringify(data)) };
			// call dynamic registration form fields schema just for new dynamic reg forms
			if (data.registration_form?.dynamic_registration_form) {
				this.getRegistrationFormDetails(data.registration_form._id);
			}
			this.canEdit = true;
		});
	};

	loadActionDetails(): void {
		this.applicationDetailService.getSharedActionDetails(this.action || '').subscribe((data: PublicAction) => {
			this.approver = data.approver;
		});
	}

	// eslint-disable-next-line @typescript-eslint/no-shadow
	generateApplicantObject(profile: Profile): any {
		return {
			_id: profile?._id,
			jobseeker: profile,
		};
	}

	loadCandidateData(id: string): void {
		this.candidateSearchService.profile(id, this.action).subscribe(result => {
			this.profile = result;
			// call dynamic registration form fields schema just for new dynamic reg forms
			if (result.registration_form?.dynamic_registration_form) {
				this.getRegistrationFormDetails(result.registration_form._id);
			}
			this.applicantObject = this.generateApplicantObject(this.profile);
		});
	}

	getRegistrationFormDetails(id: string): void {
		this.profileService.getProfileSchema(id).subscribe((data: RegistrationForm) => {
			let allFieldsArray: any[] = [];
			const customSteps = data.steps
				.map((step: RegistrationFormStep) => {
					// generate array of custom field with custom composites and their children fields
					return step.sections
						.map((section: RegistrationFormSection) => {
							const customFields: DynamicInput[] = [];
							section.fields.forEach((field: DynamicInput) => {
								// get the composite if at least on of its children is custom
								if (!field?.children?.length) {
									allFieldsArray.push(field);
								} else {
									allFieldsArray.push(field?.children);
								}
								if (field.type === COMPOSITE) {
									const customCompositeFields: DynamicInput[] = [];
									if (field.pre_defined) {
										this.extendedFields[field.key] = field?.children?.filter(
											(compositeField: DynamicInput) => {
												return !compositeField.pre_defined;
											},
										);
									}

									// this.extendedFields = { ...JSON.parse(JSON.stringify(this.extendedFields)) };
									if (!field.pre_defined) {
										field.children?.forEach((compositeField: DynamicInput) => {
											if (!compositeField.pre_defined) {
												customCompositeFields.push(compositeField);
											}
										});
										field.children = customCompositeFields;
										if (field.children.length) {
											customFields.push(field);
											allFieldsArray.push(field.children);
										}
									}
								} else if (!field.pre_defined) {
									customFields.push(field);
								}
							});
							section.fields = customFields;

							return section;
						})
						.filter((customSection: RegistrationFormSection) => {
							return customSection.fields?.length;
						});
				})
				.filter((customSection: RegistrationFormSection[]) => {
					return customSection.length;
				});
			// flatten all steps sections into one array
			this.customSections = [].concat.apply([], customSteps as any);
			if (this.customSections.length) {
				const other_information_schema: Schema = {
					title: 'job_seeker.other_information',
					fields: [],
					apiCall: (data_: any) => {
						this.schemaUtils.apiCalls.customSection(data_);
					},
				};
				this.customSections.forEach(section => {
					section.fields.forEach(field => {
						field.formatter = this.schemaUtils?.pipe?.[field.type] || this.schemaUtils.pipe.text;
						other_information_schema.fields.push(field);
					});
				});
				this.schema.push(other_information_schema);
			}
			allFieldsArray = [].concat.apply([], allFieldsArray);
			this.addDependencies(allFieldsArray);
		});
	}

	openAcceptRejectModal(accept: boolean): void {
		const modalConfigInput = {
			labels: {
				modalTitle: '',
				textAreaLabel: '',
				confirmButtonLabel: 'talent_acquisition.save',
				cancelButtonLabel: 'talent_acquisition.cancel',
			},
			validation: {
				required: true,
				min: 10,
				max: 255,
			},
		};
		let modalReference: NgbModalRef;
		if (accept) {
			modalReference = this.modalService.open(AcceptProfileModalComponent);
			modalConfigInput.validation.required = this.websiteSettings?.acceptance_reason_required;
			modalReference.componentInstance.isApproveReasonRequired = this.websiteSettings?.acceptance_reason_required;
		} else {
			modalConfigInput.labels.modalTitle = 'talent_acquisition.reject_profile';
			modalConfigInput.labels.textAreaLabel = 'talent_acquisition.reason_for_rejection';
			modalConfigInput.validation.required = true;
			modalReference = this.modalService.open(ReasonInputModalComponent);
			modalReference.componentInstance.config = modalConfigInput;
		}
		modalReference.result.then((result: { comment: string; dates?: Date[]; timezone?: string }) => {
			// accept returns  event: {comment:string,dates?:Date[],timezone?:string}
			this.modalConfirmed(accept, result);
		});
	}

	modalConfirmed(accept: boolean, event: { comment: string; dates?: Date[]; timezone?: string }): void {
		if (accept && this.applicationId) {
			// accept
			this.talentAcquisitionService
				.acceptApplicant(
					this.applicationId,
					event.comment,
					{ dates: event.dates, timezone: event.timezone },
					this.approver?._id,
				)
				.subscribe(() => {
					this.toastService.show('talent_acquisition.profile_accepted_successfully', {
						classname: 'bg-success text-light',
					});
				});
		} else if (this.applicationId) {
			// reject
			this.talentAcquisitionService
				.rejectApplicant(this.applicationId, event.comment, this.approver?._id)
				.subscribe(() => {
					this.toastService.show('talent_acquisition.profile_rejected_successfully', {
						classname: 'bg-success text-light',
					});
				});
		}
	}

	addDependencies(registrationForm: DynamicInput[]): void {
		console.log(registrationForm);
		this.schema.forEach(section => {
			section.fields.forEach(field => {
				if (field.children?.length) {
					field.children.forEach(childField => {
						registrationForm.forEach(registrationField => {
							if (childField.key === registrationField.key) {
								childField.dependency = registrationField.dependency;
								childField._id = registrationField?._id;
							}
						});
					});
				} else {
					registrationForm.forEach(registrationField => {
						if (field.key === registrationField.key) {
							field.dependency = registrationField.dependency;
							field._id = registrationField._id;
						}
					});
				}
			});
		});
	}
	addTagOptions(): void {
		this.tagsService.get().subscribe((result: Tag[]) => {
			this.tag.options = result.map((item: Tag) => {
				return {
					_id: item.name + '',
					option: item.name,
					label: item.name,
				};
			});
		});
		const schemaIndex = this.schema.findIndex(schema => {
			return schema.section === 'tags';
		});
		this.tag.formatter = (data: any) => this.schemaUtils.pipe.text(data);
		this.schema?.[schemaIndex]?.fields?.push(this.tag);
	}
	showToastMessage(sectionName: string) {
		this.toastService.show('job_seeker.' + sectionName + '_update_success', {
			classname: 'bg-success text-light',
		});
	}
}
