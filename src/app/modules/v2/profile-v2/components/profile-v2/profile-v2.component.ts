import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { AcceptProfileModalComponent } from '@shared/components/accept-profile-modal/accept-profile-modal.component';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { COMPOSITE } from '@shared/constants/general';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, GRADES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Profile } from '@shared/models/profile.model';
import { PublicAction } from '@shared/models/public-action-modal';
import {
	Schema,
	RegistrationForm,
	RegistrationFormStep,
	RegistrationFormSection,
} from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { generateDateObject } from '@shared/utilities/dates';
// import { certificate, educationInformation, professionalExperience, profile, summary, tags, workExperience } from '@v2/profile-v2/schemas/schema';
import { ApplicationDetailService } from 'src/app/modules/admin/talent-acquisition/application-page/application-detail.service';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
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
	applicantObject!: any;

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
				},
				{
					key: 'preferred_currency',
					value: '',
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					label: 'job_seeker.preferred_currency',
					dropdown_values_key: DROPDOWN_VALUES.CURRENCIES,
				},
			],
			apiCall: (data: any) =>
				this.profileService.submitProfessionalInformation(data).subscribe(result => {
					console.log(result);
				}),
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
						{ _id: 'true', option: 'true', label: 'yes' },
						{ _id: 'false', option: 'false', label: 'no' },
					],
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
				},
				{
					key: 'languages',
					label: 'Languages',
					isCard: true,
					multiple: true,
					type: 'composite',
					children: [
						{
							type: 'dropdown_values',
							key: 'language',
							label: 'Language',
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
							label: 'Level',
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
							},
							dependency: [],
						},
					],
				},
			],
			apiCall: (data: any) =>
				this.profileService.submitPersonalInformation(data).subscribe(result => {
					console.log(result);
				}),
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
						},
						{
							key: 'job',
							label: 'job_seeker.job_title',
							type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						},
						{
							key: 'sector',
							label: 'job_seeker.sector',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.SECTORS,
						},
						{
							key: 'country',
							label: 'job_seeker.country',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
						},
						{
							key: 'city',
							label: 'job_seeker.city',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.CITIES,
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
							key: 'currently_working',
							label: 'job_seeker.currently_working',
							type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
							validations: {
								exists: false,
								isFloat: false,
								isEmail: false,
								isBoolean: true,
							},
						},
						{
							key: 'default',
							label: 'job_seeker.default',
							type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
							config: {
								isSwitch: true,
							},
						},
						{
							key: 'roles_and_responsibilities',
							label: 'job_seeker.roles_and_responsibilities',
							type: INPUT_BUILDER_TYPES.FREE_TEXT,
						},
					],
				},
			],
			apiCall: (data: any) =>
				this.profileService.submitWorkExperiences(data).subscribe(result => {
					console.log(result);
				}),
		},
		{
			title: 'job_seeker.summary',
			fields: [
				{
					key: 'summary',
					label: 'job_seeker.summary',
					type: INPUT_BUILDER_TYPES.FREE_TEXT,
				},
			],
			fullWidth: true,
			apiCall: (data: any) =>
				this.profileService.submitWorkExperiences(data).subscribe(result => {
					console.log(result);
				}),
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
							type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
						},
					],
				},
			],
			customView: {
				title: 'university_or_school',
				fields: [
					{ fields: ['currently_studying'] },
					{ fields: ['start_date', 'end_date'], separator: '-' },
					{ fields: ['grade', 'grading_system'], separator: '/' },
					{ fields: ['educational_qualification'] },
					{ fields: ['field_of_study'] },
					{ fields: ['city', 'country'], separator: ',' },
				],
			},
			apiCall: (data: any) =>
				this.profileService.submitEducation(data).subscribe(result => {
					console.log(result);
				}),
		},
		{
			title: 'job_seeker.certificates',
			fields: [],
			apiCall: (data: any) =>
				this.profileService.submitCertificates(data).subscribe(result => {
					console.log(result);
				}),
		},
		{
			title: 'job_seeker.tags',
			fields: [
				{
					key: 'tags',
					label: 'job_seeker.tags_label',
					value: '',
					placeholder: 'job_seeker.tags_placeholder',
					validations: {
						exists: true,
					},
					config: {
						multiple: true,
					},
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				},
			],
			apiCall: (data: any) =>
				this.profileService.submitTags(data).subscribe(result => {
					console.log(result);
				}),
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
	) {}

	ngOnInit(): void {
		const id = this.route.snapshot.params.id;
		this.applicationId = this.route.snapshot.queryParams.application;
		this.action = this.route.snapshot.queryParams.action;
		if (id) {
			this.loadCandidateData(id);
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
			// const registrationForm= JSON.parse(JSON.stringify(data))
			let m: any[] = [];
			const customSteps = data.steps
				.map((step: RegistrationFormStep) => {
					// generate array of custom field with custom composites and their children fields
					return step.sections
						.map((section: RegistrationFormSection) => {
							const customFields: DynamicInput[] = [];
							section.fields.forEach((field: DynamicInput) => {
								// get the composite if at least on of its children is custom
								if (!field?.children?.length) {
									m.push(field);
								} else {
									m.push(field?.children);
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
											m.push(field.children);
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
			m = [].concat.apply([], m);
			this.addDependencies(m);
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
		console.log(this.schema);
	}
}
