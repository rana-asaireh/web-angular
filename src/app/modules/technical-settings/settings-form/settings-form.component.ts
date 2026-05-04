import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { populateDropDownItems } from '@shared/utilities/drop-down-items';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { combineLatest, Observable } from 'rxjs';
import { TechnicalSettingsService } from '../services/technical-settings.service';
import { ListService } from '../../admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { List } from '@shared/models/dropdown-values.model';
import { CountriesAndCitiesService } from '../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { City } from '@shared/models/countries-and-cities.model';
import { TimezonesService } from '@shared/services/timezones/timezones.service';
import { CurrenciesService } from '@shared/services/currencies/currencies.service';
import { DynamicInput, DynamicInputConfigs, SelectedDate, Option } from '@shared/models/dynamic-input.model';
import { ServiceProviderService } from '@shared/services/service-provider/service-provider.service';
import { ActiveService } from '@shared/models/service-provider.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TranslateFieldService } from '@shared/services/translations/translate-field.service';
import { SocialMediaSettings } from '@shared/models/social-media-settings';
import { OnlineMeetingOption } from '@shared/models/online-meeting-option';
import {
	DEFAULT_EVALUATION_FORM_SCORE,
	SERVICE_PROVIDER_GROUPS,
	SESSION_TIMEOUT_PERIOD,
	TOAST_DEFAULT_DELAY,
	HTTPS_URL_REGEX,
	DAYS_OF_WEEK,
} from '@shared/constants/general';

import { DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ENABLE_SHARE_WTIH_CLIENT_KEY, LANGUAGE, OFFER_DOCUMENT_TYPES } from '@shared/constants/website-settings';
import { UsersEmailsData } from '@shared/models/system-users.model';
import { User } from '@shared/models/user.model';
import { NgbDate, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { JOB_VISABILITY } from '@shared/constants/jobs';
import { URL_REGEX } from '@shared/constants/regex';
import { USER_TYPES } from '@shared/constants/users';

import { getDateString } from '@shared/utilities/dates';
import { JoiningDateFieldService } from '@shared/services/joining-date-field.service';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';
import { STAGE_ACTIONS } from '@shared/constants/stages';

@Component({
	selector: 'hyr-settings-form',
	templateUrl: './settings-form.component.html',
	styleUrls: ['./settings-form.component.scss'],
})
export class SettingsFormComponent implements OnInit {
	formGroup!: FormGroup;
	isSubmitting = false;
	meetingSetting: OnlineMeetingOption | object = {};
	showEnableLineScoreEvaluationForm!: boolean;
	socialMediaFormGroupValue: SocialMediaSettings = {
		show_facebook_icon: false,
		show_twitter_icon: false,
		show_whatsapp_icon: false,
		show_linkedIn_icon: false,
		show_email_icon: false,
		show_gulf_icon: false,
	};
	websiteSettings: any = {};
	isMeetingFormValid = true;
	evaluationFormScoreNumber = '0';
	OFFER_DOCUMENT_TYPES = OFFER_DOCUMENT_TYPES;
	phoneDefaultCountry = new Dropdown({
		key: 'phone_default_country',
		value: '',
		label: 'technical_settings.phone_default_country',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobSeekerCountryOfResidence = new Dropdown({
		key: 'jobseeker_country_of_residence',
		value: '',
		label: 'man_power_plan.country_of_residence',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobSeekerNationality = new Dropdown({
		key: 'jobseeker_nationality',
		value: '',
		label: 'job_seeker.nationality',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobSeekerSector = new Dropdown({
		key: 'jobseeker_sector',
		value: '',
		label: 'job_seeker.sector',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobPostCountryOfResidence = new Dropdown({
		key: 'job_post_country_of_residence',
		value: '',
		label: 'man_power_plan.country_of_residence',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobPostCity = new Dropdown({
		key: 'job_post_city',
		value: '',
		label: 'man_power_plan.city_of_the_job',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
	});
	jobPostNationality = new Dropdown({
		key: 'job_post_nationality',
		value: '',
		label: 'job_seeker.nationality',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobPostVisaStatus = new Dropdown({
		key: 'job_post_visa_status',
		value: '',
		label: 'man_power_plan.visa_status',
		placeholder: 'man_power_plan.select',
		options: [],
		config: {
			isSearchable: true,
		},
	});
	jobPostSector = new Dropdown({
		key: 'job_post_sector',
		value: '',
		label: 'job_seeker.sector',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobPostMinimumEducation = new Dropdown({
		key: 'job_post_minimum_education',
		value: '',
		label: 'man_power_plan.minimum_education',
		placeholder: 'man_power_plan.select',
		options: [],
		config: {
			isSearchable: true,
		},
	});
	jobPostJobType = new Dropdown({
		key: 'job_post_job_type',
		value: '',
		label: 'technical_settings.job_type',
		options: [],
		config: { isSearchable: true },
	});
	defaultCurrency = new Dropdown({
		key: 'default_currency',
		label: 'technical_settings.default_currency',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: { required: true },
	});

	jobSeekerPreferredCurrency = new Dropdown({
		key: 'job_seeker_preferred_currency',
		label: 'technical_settings.preferred_currency',
		options: [],
		config: {
			isSearchable: true,
		},
	});

	addNationalId = new Checkbox({
		key: 'show_national_id',
		label: 'technical_settings.add_national_id',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});
	canSeeStages = new Checkbox({
		key: 'job_seeker_can_see_stages',
		label: 'technical_settings.can_see_stages',
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	});
	canUpdateJobSeekerJoiningDate = new Checkbox({
		key: 'job_seeker_can_update_joining_date',
		label: 'technical_settings.can_update_joining_date',
		value: true,
		config: {
			hideTopLabel: true,
		},
	});
	canSeeCurrentProcessStage: DynamicInput = {
		key: 'job_seeker_can_see_current_process_stage',
		label: 'technical_settings.can_see_current_process_stage',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	enableSalaryScaleOnShortlistCandidate: DynamicInput = {
		key: 'enable_salary_scale_on_shortlist_candidate',
		label: 'technical_settings.enable_salary_scale_on_shortlist_candidate',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	advancedAiMatchingEnabled: DynamicInput = {
		key: 'enable_advanced_ai_matching',
		label: 'technical_settings.enable_advanced_ai_matching',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	enablePaidJobApplications: DynamicInput = {
		key: 'enable_paid_job_applications',
		label: 'technical_settings.enable_paid_job_applications',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	enableToggleUser: DynamicInput = {
		key: 'jobseeker_view_enabled',
		label: 'technical_settings.enable_toggle_user',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	enableJobseekerViewAsInternal: DynamicInput = {
		key: 'enable_jobseeker_view_as_internal',
		label: 'technical_settings.enable_jobseeker_view_as_internal',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	EnableInternalCandidatesAsAdminUsers: DynamicInput = {
		key: 'internal_candidates_as_admin_users',
		label: 'technical_settings.enable_internal_candidates_as_admin_users',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	enableAttachInviewsReportToRegretEmail: DynamicInput = {
		key: 'attach_inviews_report_to_regret_email',
		label: 'technical_settings.attach_inviews_report_to_regret_email',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	enableAttachInviewsReportToSuccessfulEmail: DynamicInput = {
		key: 'attach_inviews_report_to_successful_email',
		label: 'technical_settings.attach_inviews_report_to_successful_email',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	canRescheduleInterview: DynamicInput = {
		key: 'job_seeker_can_reschedule_interview',
		label: 'technical_settings.can_reschedule_interview',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	performanceMeasurementEnabled: DynamicInput = {
		key: 'performance_measurement_enabled',
		label: 'technical_settings.performance_measurement_enabled',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	jobSuggestions: DynamicInput = {
		key: 'show_job_suggestions',
		label: 'technical_settings.show_job_suggestions',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	hideJobsFilterFromCandidateSide: DynamicInput = {
		key: 'hide_jobs_filter_from_candidate_side',
		label: 'technical_settings.hide_jobs_filter_from_candidate_side',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	hideJobsFromCandidateSide: DynamicInput = {
		key: 'hide_jobs_from_candidate_side',
		label: 'technical_settings.hide_jobs_from_candidate_side',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	hideMyJobsFromCandidateSide: DynamicInput = {
		key: 'hide_my_jobs_from_candidate_side',
		label: 'technical_settings.hide_my_jobs_from_candidate_side',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	canApplyCandidate = new Checkbox({
		key: 'can_apply_candidate_to_job',
		label: 'technical_settings.can_apply_candidate_to_job',
		value: true,
		config: {
			hideTopLabel: true,
		},
	});
	enableClickingOnNumberOfApplication: DynamicInput = {
		key: 'show_applications_by_hiring_manager',
		label: 'technical_settings.can_click_on_number_of_application',
		value: true,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	preventApplyForMoreThanOneJob = new Checkbox({
		key: 'prevent_candidate_from_apply_more_than_job',
		label: 'technical_settings.prevent_apply_for_more_than_one_job',
		value: true,
		config: {
			hideTopLabel: true,
		},
	});
	adminLoginHideEmailPassword: DynamicInput = {
		key: 'admin_login_hide_email_password',
		label: 'technical_settings.admin_login_hide_email_password',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	headScriptsTextArea = new TextArea({
		key: 'head_scripts',
		label: '',
		config: {
			hideTopLabel: true,
			rows: 7,
			acceptHtmlTags: true,
		},
	});
	bodyScriptsTextArea = new TextArea({
		key: 'body_scripts',
		label: '',
		config: {
			hideTopLabel: true,
			rows: 7,
			acceptHtmlTags: true,
		},
	});
	hiddenFields: InputBase<string> = new Dropdown({
		key: 'hidden_fields',
		label: 'technical_settings.hidden_fields',
		value: '',
		config: {
			multiple: true,
			isSearchable: true,
			addTag: true,
			canClearAll: false,
		},
		options: [
			{ id: 1, key: 'nationalities', value: 'nationalities' },
			{ id: 2, key: 'nationality', value: 'nationality' },
			{ id: 3, key: 'age', value: 'age' },
			{ id: 4, key: 'gender', value: 'gender' },
			{ id: 5, key: 'maritalStatus', value: 'maritalStatus' },
			{ id: 6, key: 'birthday', value: 'birthday' },
			{ id: 7, key: 'dateOfBirth', value: 'dateOfBirth' },
			{ id: 8, key: 'criteriaGender', value: 'criteriaGender' },
			{ id: 9, key: 'criteriaApplicantNationality', value: 'criteriaApplicantNationality' },
			{ id: 10, key: 'date_of_birth', value: 'date_of_birth' },
			{ id: 11, key: 'marital_status', value: 'marital_status' },
			{ id: 12, key: 'drivingLicense', value: 'drivingLicense' },
		],
	});

	showRoutingDocs: DynamicInput = {
		key: 'show_routing_docs',
		label: 'technical_settings.show_routing_docs',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			isSwitch: true,
			hideTopLabel: true,
		},
	};
	disableAutomaticCurrencyExchange: DynamicInput = {
		key: 'switch_exchange_currency_to_automatic_mode',
		label: 'technical_settings.disable_automatic_currency_exchange',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			isSwitch: true,
			hideTopLabel: true,
		},
	};
	enableCvConfirmationOnApply: DynamicInput = {
		key: 'enable_cv_confirmation_on_apply',
		label: 'technical_settings.enable_cv_confirmation_on_apply',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			isSwitch: true,
			hideTopLabel: true,
		},
	};
	currencyExchangeServiceUrl: DynamicInput = {
		key: 'currency_exchange_url',
		label: 'technical_settings.currency_exchange_url',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};

	addJob: DynamicInput = {
		key: 'add_job',
		label: 'technical_settings.add_job',
		validations: {
			exists: true,
		},
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	showNominationSection: DynamicInput = {
		key: 'show_nominee_section',
		label: 'technical_settings.show_nomination',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	enableSeparateLoginPage: DynamicInput = {
		key: 'separate_users_login_enabled',
		label: 'technical_settings.separate_users_login',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	showFullJobDetails: DynamicInput = {
		key: 'show_full_job_details',
		label: 'technical_settings.show_full_job_details',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	hideSalaryScale: DynamicInput = {
		key: 'hide_salary_scale',
		label: 'technical_settings.hide_salary_scale',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	hideSalaryExpectationsInSharedApplicants: DynamicInput = {
		key: 'hide_salary_expectations_in_shared_applicants',
		label: 'technical_settings.hide_salary_expectations_in_shared_applicants',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	displaySalaryScaleInSharedApplications: DynamicInput = {
		key: 'display_salary_scale_in_shared_applications',
		label: 'technical_settings.display_salary_scale_in_shared_applications',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	multiFactorAuthentication: DynamicInput = {
		key: 'multi_factor_authentication',
		label: 'technical_settings.mfa_enable',
		validations: {
			exists: true,
		},
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	multiFactorAuthenticationEmail: DynamicInput = {
		key: 'enable_multi_factor_authentication_through_email',
		label: 'technical_settings.enable_multi_factor_authentication_through_email',
		validations: {
			exists: true,
		},
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	multiFactorAuthenticationUserTypes: DynamicInput = {
		key: 'multi_factor_authentication_through_email_user_types',
		label: 'technical_settings.apply_to',
		validations: {
			exists: true,
		},
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			removeControllerOnDestroy: true,
		},
		options: this.generateUserTypesOptions(),
	};
	multiFactorAuthenticationExcludedUsers = new Dropdown({
		key: 'multi_factor_authentication_excluded_users',
		label: 'technical_settings.multi_factor_authentication_through_email_excluded_users',
		config: {
			isSearchable: true,
			multiple: true,
		},
		options: [],
	});

	limitedSessions: DynamicInput = {
		key: 'limited_sessions',
		label: 'technical_settings.limited_sessions',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	enablePasswordLifeTime: DynamicInput = {
		key: 'password_life_time_enabled',
		label: 'technical_settings.password_life_time_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	enableLogoRedirect: DynamicInput = {
		key: 'enable_logo_redirect',
		label: 'technical_settings.enable_logo_redirect',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	logoRedirectUrl: DynamicInput = {
		key: 'logo_redirect_url',
		label: 'technical_settings.redirect_url',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			pattern: HTTPS_URL_REGEX,
			exists: true,
		},
		config: {
			removeControllerOnDestroy: true,
		},
	};
	passwordLifeTime: DynamicInput = {
		key: 'password_life_time',
		label: 'technical_settings.password_life_time',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			isFloat: true,
			isInteger: true,
			min: 1,
		},
	};
	passwordLifeTimeExceptedUsers = new Dropdown({
		key: 'password_life_time_excluded_users',
		label: 'technical_settings.password_life_time_excepted_users',
		config: {
			isSearchable: true,
			multiple: true,
			currentOption: [{}],
		},
		options: [],
	});

	sessionsLimitationExceptedUsers = new Dropdown({
		key: 'session_excluded_users',
		label: 'technical_settings.session_excepted_users',
		config: {
			isSearchable: true,
			multiple: true,
			currentOption: [{}],
		},
		options: [],
	});

	numberOfPasswords: DynamicInput = {
		key: 'numberOfPasswords',
		label: 'technical_settings.number_of_passwords',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			isFloat: true,
			isInteger: true,
			min: 0,
		},
	};

	currencyExchangeServiceKey: DynamicInput = {
		key: 'currency_exchange_key',
		label: 'technical_settings.currency_exchange_key',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	interviewTimeZone = new Dropdown({
		key: 'interview_time_zone',
		value: '',
		label: 'technical_settings.interview_time_zone',
		placeholder: 'man_power_plan.select',
		options: [],
		config: {
			isSearchable: true,
		},
	});
	selectedCountryId = '';
	language = LANGUAGE.EN;

	companyDomain: DynamicInput = {
		key: 'company_domain',
		label: 'technical_settings.company_domain',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			classes: 'mb-2',
			addTag: true,
			multiple: true,
		},
	};
	signUpDomainRestriction: DynamicInput = {
		key: 'user_domain_restriction',
		label: 'technical_settings.user_domain_restriction',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			classes: 'mb-2',
			addTag: true,
			multiple: true,
		},
	};
	fakeEmailsRestriction: DynamicInput = {
		key: 'fake_emails_restriction',
		label: 'technical_settings.fake_emails_restriction',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			classes: 'mb-2',
			addTag: true,
			multiple: true,
		},
	};
	internalDatabase: DynamicInput = {
		key: 'internal_database',
		label: 'technical_settings.internal_database',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	internalDataHubInput: DynamicInput = {
		key: 'enable_internal_data_hub',
		label: 'technical_settings.enable_internal_data_hub',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	bannedCandidateScreen: DynamicInput = {
		key: 'enable_banned_candidate_screen',
		label: 'technical_settings.enable_banned_candidate_screen',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	filterByOrg: DynamicInput = {
		key: 'filter_by_org',
		label: 'technical_settings.filter_by_org_structure',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	lockJobCode: DynamicInput = {
		key: 'template_job_code_immutable',
		label: 'technical_settings.lock_job_code',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	canAssignRecruiter: DynamicInput = {
		key: 'can_assign_recruiter',
		label: 'technical_settings.can_assign_recruiter',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	acceptanceReasonRequired: DynamicInput = {
		key: 'acceptance_reason_required',
		label: 'technical_settings.acceptance_reason_required',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	profileActionAutomated: DynamicInput = {
		key: 'profile_action_automated',
		label: 'technical_settings.profile_action_automated',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	recruiterCanAcceptInterview: DynamicInput = {
		key: 'can_recruiter_accept_interview',
		label: 'technical_settings.can_recruiter_accept_interview',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};

	allowMoveToPreviousStage: DynamicInput = {
		key: 'allow_move_to_previous_stage',
		label: 'technical_settings.allow_move_to_previous_stage_v1',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			isSwitch: true,
			hideTopLabel: true,
		},
	};
	abilityToShowExEmployee: DynamicInput = {
		key: 'ability_to_show_is_ex_employee',
		label: 'technical_settings.ability_to_show_is_ex_employee',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold',
			isSwitch: true,
			hideTopLabel: true,
		},
	};
	loginAndSignupSectionVisibility: DynamicInput = {
		key: 'login_and_signup_section_visibility',
		label: 'technical_settings.login_and_signup_section_visibility',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold',
			isSwitch: true,
			hideTopLabel: true,
		},
	};
	disableRefresherToken: DynamicInput = {
		key: 'token_refresh_enabled',
		label: 'technical_settings.session_timeout_controls',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold',
			isSwitch: true,
			hideTopLabel: true,
		},
	};
	targetedOrgStructureEnabled: DynamicInput = {
		key: 'targeted_org_structure_enabled',
		label: 'technical_settings.targeted_org_structure_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		validations: {
			exists: true,
		},
		config: {
			labelClasses: 'font-weight-bold mx-1',
			isSwitch: true,
			hideTopLabel: true,
		},
	};

	stageTemplatesEnabled: DynamicInput | undefined;

	canSeeAllUploadedDocuments = new Checkbox({
		key: 'show_candidate_document',
		label: 'technical_settings.can_see_all_uploaded_documents',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});

	suggestInterviewDate: DynamicInput = {
		key: 'suggest_interview_date',
		label: 'technical_settings.suggest_interview_date',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	interviewEvaluationApprovalEnabled: DynamicInput = {
		key: 'interview_evaluation_approval_enabled',
		label: 'technical_settings.interview_evaluation_approval_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	evaluationFormRefillEnabled: DynamicInput = {
		key: 'evaluation_form_refill_enabled',
		label: 'technical_settings.evaluation_form_refill',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	canFillEvaluationBeforeTime: DynamicInput = {
		key: 'can_fill_evaluation_before_time',
		label: 'technical_settings.can_fill_evaluation_before_time',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	enableInterviewerSuggestedDate: DynamicInput = {
		key: 'enable_interviewer_suggested_dates',
		label: 'technical_settings.enable_interviewer_suggested_dates_v1',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	enableAutomaticDetectionTimezone: DynamicInput = {
		key: 'enable_automatic_detection_timezone',
		label: 'technical_settings.enable_automatic_detection_timezone',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	enableInterviewPdfExport: DynamicInput = {
		key: 'enable_print_interview_details',
		label: 'technical_settings.enable_interview_pdf_export',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	disableExportPdfInViewFile: DynamicInput = {
		key: 'disable_export_pdf_in_view_file',
		label: 'technical_settings.disable_export_pdf_in_view_file',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	disablePrintPdfInViewFile: DynamicInput = {
		key: 'disable_print_pdf_in_view_file',
		label: 'technical_settings.disable_print_pdf_in_view_file',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	enabletestingMode: DynamicInput = {
		key: 'enable_testing_mode',
		label: 'technical_settings.testing_mode',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	evaluationFormScore: DynamicInput = {
		key: 'evaluation_form_score',
		label: 'technical_settings.evaluation_form_score',
		placeholder: 'technical_settings.evaluation_form_score',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
			isFloat: true,
			isInteger: true,
			min: 1,
			max: 100,
		},
	};

	companyNameInEnglish: DynamicInput = {
		key: 'company_name_en',
		label: 'technical_settings.company_name_en',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		config: {
			classes: 'mb-2',
		},
	};
	companyNameInArabic: DynamicInput = {
		key: 'company_name_ar',
		label: 'technical_settings.company_name_ar',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		config: {
			classes: 'mb-2',
		},
	};
	companyWebsite: DynamicInput = {
		key: 'company_website',
		label: 'technical_settings.company_website',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		config: {
			classes: 'mb-2',
		},
		validations: {
			pattern: URL_REGEX,
		},
	};
	preventSalaryRangeInOffers: DynamicInput = {
		key: 'enable_salary_range',
		label: 'technical_settings.prevent_salary_range_in_offer_latters',
		validations: {
			exists: true,
		},
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	recruiterNotificationOfferApproval: DynamicInput = {
		key: 'enable_recruiter_notification_on_offer_approval',
		label: 'technical_settings.recruiter_notification_offer_approval',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	reShareRejectedOfferCheckbox: DynamicInput = {
		key: 'rejected_offers_reshare_enabled',
		label: 'technical_settings.rejected_and_expired_offers_reshare_enabled',
		validations: {
			exists: true,
		},
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	enableVisibilityOfOrganizationStructure: DynamicInput = {
		key: 'show_org_structure_unit',
		label: 'technical_settings.enable_visibility_of_organization_structure_units',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	enableForceSeparatedLoginPageForAdmin: DynamicInput = {
		key: 'separate_users_login_enabled',
		label: 'technical_settings.separate_users_login',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	defaultNumberOfVacancies: DynamicInput = {
		key: 'number_of_vacancies',
		label: 'technical_settings.default_number_of_vacancies',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
		},
		validations: {
			isFloat: true,
			min: 1,
		},
	};
	editJobOnPublish: DynamicInput = {
		key: 'edit_job_on_publish',
		label: 'technical_settings.edit_job_on_publish',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	abilityToNotifyTheCandidateOnceMoveUserFromStageToOther: DynamicInput = {
		key: 'notify_candidate_once_moved',
		label: 'technical_settings.notify_candidate_once_moved',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	hideCommentSectionInEvaluationForm: DynamicInput = {
		key: 'hide_comment_section_in_evaluation_form',
		label: 'technical_settings.hide_comment_section_in_evaluation_form',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	enableReminderWorkingDaysManagement: DynamicInput = {
		key: 'enable_reminder_working_days_management',
		label: 'technical_settings.enable_reminder_working_days_management',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	selectSpecificDaysToSkipReminders: DynamicInput = {
		key: 'select_specific_days_to_skip_reminders',
		label: 'technical_settings.select_specific_days_to_skip_reminders',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			isSearchable: false,
			multiple: true,
			removeControllerOnDestroy: true,
		},
		options: DAYS_OF_WEEK.map((value, index) => ({
			_id: index.toString(),
			option: value,
		})),
	};
	selectSpecificDatesToSkipReminders: DynamicInput = {
		key: 'select_specific_dates_to_skip_reminders',
		label: 'technical_settings.select_specific_dates_to_skip_reminders',
		type: INPUT_BUILDER_TYPES.DATE,
		validations: {
			min_date: 'now',
		},
		config: {
			multiple: true,
			customDatePicker: true,
		},
	};
	enableVisibilityOfContractType: DynamicInput = {
		key: 'enable_contract_type',
		label: 'technical_settings.enable_visibility_of_contract_type',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	uncheckNotifyCandidateCheckBox: DynamicInput = {
		key: 'notify_candidate',
		label: 'technical_settings.uncheck_notify_candidate_checkbox',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
		},
	};

	enableEditJobRequestForHiringManager: DynamicInput = {
		key: 'edit_job_on_request',
		label: 'technical_settings.edit_job_on_request',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	enableCommentOnJobRequestForHiringManager: DynamicInput = {
		key: 'comment_on_request_job',
		label: 'technical_settings.comment_on_request_job',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	NationalIdLength: DynamicInput = {
		key: 'national_id_length',
		label: 'technical_settings.national_id_length',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		config: {
			classes: 'mb-2',
		},
		validations: {
			isFloat: true,
			min: 1,
			max: 50,
		},
	};
	allowSkipEvaluationQuestion: DynamicInput = {
		key: 'allow_skip_evaluation_question',
		label: 'technical_settings.enable_skip_evaluation_question',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	enableFivePointsEvaluationQuestionFields: DynamicInput = {
		key: 'enable_line_score_evaluation_form',
		label: '',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	mustViewProfileBeforeAction: DynamicInput = {
		key: 'must_view_profile_before_action',
		label: 'technical_settings.must_view_profile_before_action',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
		},
	};
	matchingScoreEnabled: DynamicInput = {
		key: 'matching_score_enabled',
		label: 'technical_settings.matching_score_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
		},
	};
	connectOrgStructureWithJobTemplate: DynamicInput = {
		key: 'connect_org_structure_with_job_template',
		label: 'technical_settings.connect_org_structure_with_job_template',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	numberOfDecimalsDigitsForBenefits: DynamicInput = {
		key: 'number_of_decimals_digits_for_benefits',
		label: 'technical_settings.number_of_decimals_digits_for_benefits',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		config: {
			classes: 'mb-2',
		},
		validations: {
			isFloat: true,
			isInteger: true,
			min: 0,
			max: 50,
		},
	};
	agencyCandidateProtectedWorkFlow: DynamicInput = {
		key: 'apply_new_agency_work_flow',
		label: 'technical_settings.apply_new_agency_work_flow',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	isPasswordLifeTimeEnabled = false;
	careerFairEnabled: DynamicInput = {
		key: 'career_fair_enabled',
		label: 'technical_settings.career_fair_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	hideQuestionWeight: DynamicInput = {
		key: 'hide_evaluation_question_weight',
		label: 'technical_settings.hide_question_weight',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	evaluationFormGeneralCommentsRequired: DynamicInput = {
		key: 'evaluation_form_general_comments_required',
		label: 'technical_settings.evaluation_form_general_comments_required',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	isMultiEmployerEnable: DynamicInput | undefined;

	uploadCvExpectedSalaryPercentageRangeEnabled: DynamicInput = {
		key: 'upload_cv_expected_salary_percentage_range_enabled',
		label: 'technical_settings.upload_cv_expected_salary_percentage_range_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	showLastOrgUnitOnlyInteriewEasyApproval: DynamicInput = {
		key: 'show_last_org_unit_only_interview_easy_approval',
		label: 'technical_settings.show_last_org_unit_only_interview_easy_approval',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	customEmails: DynamicInput = {
		key: 'custom_email_enabled',
		label: 'technical_settings.custom_email_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	showLastOrgUnitOnlyOfferEasyApproval: DynamicInput = {
		key: 'hide_org_easy_offer_approval',
		label: 'technical_settings.hide_org_easy_offer_approval',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	defaultNumberOfTimeTokenExpired: DynamicInput = {
		key: 'token_expiry_time',
		label: 'technical_settings.token_expired_time_in_minutes',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		answer: [SESSION_TIMEOUT_PERIOD.toString + ''],
		config: {
			labelClasses: 'font-weight-bold mx-1',
		},
		validations: {
			isFloat: true,
			isInteger: true,
			min: 1,
		},
	};
	outlookProviderUrl: DynamicInput = {
		key: 'outlook_provider_url',
		label: 'technical_settings.outlook_provider_url_v2',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};

	formBuilderEmailTrigger: DynamicInput = {
		key: 'form_builder_email_trigger',
		label: 'technical_settings.form_builder_email_trigger',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	vacancyBasedSuccessStageRestrictionEnable: DynamicInput = {
		key: 'vacancy_based_success_stage_restriction_enabled',
		label: 'technical_settings.vacancy_based_success_stage_restriction',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	weightedForm: DynamicInput = {
		key: 'weighted_form_enabled',
		label: 'technical_settings.weighted_form_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	enableAllApplicantsScoreView: DynamicInput = {
		key: 'enable_all_applicants_score_view',
		label: 'technical_settings.enable_all_applicants_score_view',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	enabledInterviewTypeSelection: DynamicInput = {
		key: 'enable_interview_type_selection_for_hiring_manager',
		label: 'technical_settings.enable_interview_type_selection_for_hiring_manager',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	calculateYearsOfExperienceAutomatically: DynamicInput = {
		key: 'enable_automatic_years_of_experience_calculation',
		label: 'technical_settings.calculate_years_of_experience_automatically',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	allowHiringManagersGroupAsInterviewers: DynamicInput = {
		key: 'allow_hiring_managers_group_as_interviewers',
		label: 'technical_settings.allow_hiring_managers_group_as_interviewers',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	hideJobsStatusFromCandidateSide: DynamicInput = {
		key: 'hide_jobs_status_from_candidate_side',
		label: 'technical_settings.hide_jobs_status_from_candidate_side',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	pictureSize: DynamicInput = {
		key: 'picture_size',
		label: 'technical_settings.picture_size',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};

	hideJobRequestAction: DynamicInput = {
		key: 'hide_job_request_action',
		label: 'technical_settings.hide_job_request_action',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	onHoldEmailEnabled: DynamicInput = {
		key: 'on_hold_email_enabled',
		label: 'technical_settings.on_hold_email_enabled',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	delegationFeature: DynamicInput = {
		key: 'delegation_feature',
		label: 'technical_settings.delegation_feature',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	businessPartner: DynamicInput = {
		key: 'enable_business_partner',
		label: 'technical_settings.enable_business_partner',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	registrationFormCategoriesInput: DynamicInput = {
		key: 'registration_form_categories_enabled',
		label: 'technical_settings.registration_form_categories_enabled',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	restrictJobPostVisibilityByRegistrationForm: DynamicInput = {
		key: 'restrict_job_post_visibility_by_registration_form',
		label: 'technical_settings.restrict_job_post_visibility_by_registration_form',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	cvSize: DynamicInput = {
		key: 'maximum_cv_upload_size',
		label: 'technical_settings.maximum_cv_upload_size',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};

	visibleToJobseekerField: DynamicInput = {
		key: 'job_post_visibility',
		label: 'technical_settings.visible_To_Job_Seekers',
		options: [
			{
				_id: '1',
				option: JOB_VISABILITY.YES,
				label: 'job_seeker.yes',
			},
			{
				_id: '2',
				option: JOB_VISABILITY.NO,
				label: 'job_seeker.no',
			},
			{
				_id: '3',
				option: JOB_VISABILITY.NEITHER,
				label: 'dashboard.not_specified',
			},
		],
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
	};
	disableSkillsValidation: DynamicInput = {
		key: 'disable_skills_validation',
		label: 'technical_settings.disable_skills_validation',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	hideExpectedMonthlySalaryForInternalCandidates: DynamicInput = {
		key: 'hide_expected_monthly_salary_for_internal_candidates',
		label: 'technical_settings.hide_expected_monthly_salary_for_internal_candidates',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	automaticParsingCVInput: DynamicInput = {
		key: 'automatic_parsing_cv_enabled',
		label: 'technical_settings.automatic_parsing_cv_enabled',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	enableCvLookupAutoPopulation: DynamicInput = {
		key: 'enable_cv_lookup_auto_population',
		label: 'technical_settings.enable_cv_lookup_auto_population',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	hiringProgramCheckbox: DynamicInput = {
		key: 'hiring_program_enabled',
		label: 'technical_settings.hiring_program_enabled',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	enableCandidateSuggestedInterviewDates: DynamicInput = {
		key: 'enable_candidate_suggested_interview_dates',
		label: 'technical_settings.enable_candidate_suggested_interview_dates',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	enableMultiPeriodJoiningDateCalendar: DynamicInput = {
		key: 'enable_multi_period_joining_date_calendar',
		label: 'technical_settings.enable_multi_period_joining_date_calendar',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	enableAutoBccRecruitersOnCandidateEmails: DynamicInput = {
		key: 'enable_auto_bcc_recruiters_on_candidate_emails',
		label: 'technical_settings.enable_auto_bcc_recruiters_on_candidate_emails',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	hideReferredCandidates: DynamicInput = {
		key: 'show_referred_candidates_from_candidate_side',
		label: 'technical_settings.show_referred_candidates_from_candidate_side',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	displaySelectedDocumentsUnderOfferEnabledInput: DynamicInput = {
		key: 'display_selected_documents_under_offer_enabled',
		label: 'technical_settings.display_selected_documents_under_offer_enabled',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			isSwitch: true,
			hideTopLabel: true,
		},
	};
	selectedDocumentsUnderOffer: DynamicInput = {
		key: 'selected_documents_under_offer',
		label: 'technical_settings.selected_documents_under_offer',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		options: this.getDocumentsUnderOfferOptions(),
		config: {
			hideTopLabel: true,
			removeControllerOnDestroy: true,
		},
		validations: {
			exists: true,
		},
	};
	selectedChecklistItemsUnderOffer: DynamicInput = {
		key: 'selected_checklist_items_under_offer',
		label: 'technical_settings.selected_checklist_items_under_offer',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			multiple: true,
			removeControllerOnDestroy: true,
		},
		options: [],
	};
	selectedEvaluationFormStagesUnderOffer: DynamicInput = {
		key: 'selected_evaluation_form_stages_under_offer',
		label: 'technical_settings.selected_evaluation_form_stages_under_offer',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			multiple: true,
			removeControllerOnDestroy: true,
		},
		options: [],
	};
	isOnboardingDocumentsSelected = false;
	isEvaluationFormSelected = false;

	constructor(
		private inputGeneratorService: InputsGeneratorService,
		private technicalSettingsService: TechnicalSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
		private listService: ListService,
		private ref: ChangeDetectorRef,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private timezonesService: TimezonesService,
		private currenciesService: CurrenciesService,
		private serviceProvidersService: ServiceProviderService,
		private currentUserService: CurrentUserService,
		private translateFieldService: TranslateFieldService,
		private modalService: NgbModal,
		private joiningDateFieldService: JoiningDateFieldService,
		private stagesBuilderService: StagesBuilderService,
	) {}

	ngOnInit(): void {
		this.language = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.initializeForm();
		this.getWebsiteSettings();
		this.loadChecklistItems({});
		this.loadEvaluationFormStages();
	}

	initializeForm(): void {
		this.formGroup = this.inputGeneratorService.generateFormGroup([
			this.jobSeekerCountryOfResidence,
			this.jobSeekerNationality,
			this.jobSeekerSector,
			this.jobSeekerPreferredCurrency,
			this.jobPostCountryOfResidence,
			this.jobPostCity,
			this.jobPostNationality,
			this.jobPostVisaStatus,
			this.jobPostSector,
			this.addNationalId,
			this.canSeeStages,
			this.canUpdateJobSeekerJoiningDate,
			this.canApplyCandidate,
			this.preventApplyForMoreThanOneJob,
			this.headScriptsTextArea,
			this.bodyScriptsTextArea,
			this.hiddenFields,
			this.interviewTimeZone,
			this.defaultCurrency,
			this.canSeeAllUploadedDocuments,
			this.passwordLifeTimeExceptedUsers,
			this.sessionsLimitationExceptedUsers,
			this.phoneDefaultCountry,
			this.multiFactorAuthenticationExcludedUsers,
			this.jobPostMinimumEducation,
			this.jobPostJobType,
		]);
		this.formGroup.addControl('this.companyDomain.key', new FormGroup({}));

		combineLatest([
			this.loadSectors(DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER),
			this.loadSectors(DROPDOWN_VALUES_SECTION_TYPES.JOB_POST),
			this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER),
			this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_POST),
			this.loadVisaStatus(DROPDOWN_VALUES_SECTION_TYPES.JOB_POST),
			this.loadCurrencies(),
			this.serviceProvidersService.getActiveService(SERVICE_PROVIDER_GROUPS.CURRENCY_EXCHANGE_SERVICES),
			this.loadUsersEmails(),
			this.loadMinimumEducation({ type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST }),
			this.loadJobTypes({ type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST }),
		]).subscribe(
			([
				sectorsJobSeeker,
				sectorsJobPost,
				countriesJobSeeker,
				countriesJobPost,
				visaStatusJobPost,
				currencies,
				currencyExchangeService,
				usersEmailsData,
				minimumEducationJobPost,
				jobTypesJobPost,
			]) => {
				this.jobSeekerSector.options = populateDropDownItems((sectorsJobSeeker as List).docs, 'job_seeker');
				this.jobPostSector.options = populateDropDownItems((sectorsJobPost as List).docs, 'job_post');
				this.jobPostMinimumEducation.options = populateDropDownItems(
					(minimumEducationJobPost as List).docs,
					'job_post',
				);
				this.jobSeekerNationality.options = populateDropDownItems(
					(countriesJobSeeker as List).docs,
					'job_seeker',
				);
				this.jobSeekerCountryOfResidence.options = populateDropDownItems(
					(countriesJobSeeker as List).docs,
					'job_seeker',
				);
				this.phoneDefaultCountry.options = populateDropDownItems(
					(countriesJobSeeker as List).docs,
					'job_seeker',
				);
				this.jobPostNationality.options = populateDropDownItems((countriesJobPost as List).docs, 'job_post');
				this.jobPostCountryOfResidence.options = populateDropDownItems(
					(countriesJobPost as List).docs,
					'job_post',
				);
				this.jobPostVisaStatus.options = populateDropDownItems((visaStatusJobPost as List).docs, 'job_post');
				this.defaultCurrency.options = populateDropDownItems((currencies as List).docs, 'name');
				this.jobSeekerPreferredCurrency.options = [...(this.defaultCurrency.options ?? [])];
				this.assignCurrencyExchangeSettings(currencyExchangeService as ActiveService);
				this.passwordLifeTimeExceptedUsers.options = populateDropDownItems(
					(usersEmailsData as UsersEmailsData).docs,
					'email',
				);
				this.sessionsLimitationExceptedUsers.options = populateDropDownItems(
					(usersEmailsData as UsersEmailsData).docs,
					'email',
				);
				this.multiFactorAuthenticationExcludedUsers.options = populateDropDownItems(
					(usersEmailsData as UsersEmailsData).docs,
					'email',
				);
				this.jobPostJobType.options = populateDropDownItems((jobTypesJobPost as List).docs, 'job_post');
			},
		);
	}
	hiringManagerSuggestedJob: DynamicInput = {
		key: 'hiring_manager_suggesting_job',
		label: 'technical_settings.hiring_manager_suggesting_job',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	enableSalaryPercentageCalculation: DynamicInput = {
		key: 'enable_salary_percentage_calculation',
		label: 'technical_settings.enable_salary_percentage_calculation',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	enableOnSiteSignature: DynamicInput = {
		key: 'enable_onsite_offer_invitation',
		label: 'technical_settings.enable_onsite_offer_invitation',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	disableRecaptcha: DynamicInput = {
		key: 'switch_to_cloudflare_recaptcha',
		label: 'technical_settings.switch_to_cloudflare_recaptcha',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	EnableInternalJobPublishNotification: DynamicInput = {
		key: 'enable_internal_job_publish_notification',
		label: 'technical_settings.enable_internal_job_publish_notification',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	preventAgenciesFromAddingExistingCandidates: DynamicInput = {
		key: 'prevent_agencies_from_adding_existing_candidates',
		label: 'technical_settings.prevent_agencies_from_adding_existing_candidates',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	hideResidencyId: DynamicInput = {
		key: 'show_residency_id',
		label: 'technical_settings.hide_residency_id',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	hideNationalSecurityId: DynamicInput = {
		key: 'show_national_security_id',
		label: 'technical_settings.hide_national_security_id',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	approverCycleForOfferRequisition: DynamicInput = {
		key: 'approver_cycle_for_offer_requisition',
		label: 'technical_settings.approver_cycle_for_offer_requisition',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	enableMultiLevelApprovals: DynamicInput = {
		key: 'enable_multi_level_approvals',
		label: 'technical_settings.enable_multi_level_approvals',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			mainHint: 'technical_settings.enable_multi_level_approvals_hint',
		},
	};
	preventAddingJobWithoutRecruiter: DynamicInput = {
		key: 'prevent_adding_job_without_recruiter',
		label: 'technical_settings.prevent_adding_job_without_recruiter',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	jobVacancyApproverCycleEnabledInput: DynamicInput = {
		key: 'job_vacancy_approver_cycle_enabled',
		label: 'technical_settings.job_vacancy_approver_cycle_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			isSwitch: true,
			hideTopLabel: true,
		},
	};
	enableShareWithClientInput: DynamicInput = {
		key: ENABLE_SHARE_WTIH_CLIENT_KEY,
		label: 'technical_settings.enable_share_with_client',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			isSwitch: true,
			hideTopLabel: true,
		},
	};

	enableOfferExpirationDate: DynamicInput = {
		key: 'enable_offer_expiration_date',
		label: 'technical_settings.enable_offer_expiration_date',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	enableCompositeFieldLogic: DynamicInput = {
		key: 'checklist_composite_field_logic_enabled',
		label: 'technical_settings.checklist_composite_field_logic_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	enableSalaryPosition: DynamicInput = {
		key: 'enable_salary_position',
		label: 'technical_settings.enable_salary_position',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	shareRejectionReasonEnabled: DynamicInput = {
		key: 'share_rejection_reason_enabled',
		label: 'technical_settings.share_rejection_reason_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	restrictStageModificationForRecruiters: DynamicInput = {
		key: 'restrict_stage_modification_for_recruiters',
		label: 'technical_settings.restrict_stage_modification_for_recruiters',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	aiJobDescriptionGeneratorEnabledInput: DynamicInput = {
		key: 'ai_job_description_generator_enabled',
		label: 'technical_settings.ai_job_description_generator_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};

	getWebsiteSettings(): void {
		this.websiteSettingsService.loadWebsiteSettings().subscribe(websiteSettings => {
			this.websiteSettings = websiteSettings;
			const websiteSettingsDefaultValues = websiteSettings?.default_values;
			const {
				multi_employer_enabled,
				stage_templates_enabled,
				show_national_id,
				show_routing_docs,
				job_seeker_can_see_current_process_stage,
				enable_salary_scale_on_shortlist_candidate,
				enable_advanced_ai_matching,
				enable_paid_job_applications,
				job_seeker_can_reschedule_interview,
				jobseeker_view_enabled,
				enable_jobseeker_view_as_internal,
				can_recruiter_accept_interview,
				head_scripts,
				body_scripts,
				job_seeker_can_see_stages,
				job_seeker_can_update_joining_date,
				show_applications_by_hiring_manager,
				can_apply_candidate_to_job,
				prevent_candidate_from_apply_more_than_job,
				hidden_fields,
				msteams_settings,
				zoom_settings,
				power_bi_settings,
				inviews_settings,
				default_currency_obj,
				company_domain,
				user_domain_restriction,
				fake_emails_restriction,
				filter_by_org,
				template_job_code_immutable,
				can_assign_recruiter,
				acceptance_reason_required,
				profile_action_automated,
				allow_move_to_previous_stage,
				ability_to_show_is_ex_employee,
				login_and_signup_section_visibility,
				token_refresh_enabled,
				token_expiry_time,
				default_language,
				targeted_org_structure_enabled,
				add_job,
				show_nominee_section,
				show_full_job_details,
				hide_salary_scale,
				hide_salary_expectations_in_shared_applicants,
				display_salary_scale_in_shared_applications,
				multi_factor_authentication,
				enable_multi_factor_authentication_through_email,
				multi_factor_authentication_through_email_user_types,
				limited_sessions,
				password_life_time_enabled,
				logo_redirect_url,
				enable_logo_redirect,
				show_candidate_document,
				internal_database,
				enable_internal_data_hub,
				enable_all_applicants_score_view,
				enable_interview_type_selection_for_hiring_manager,
				enable_banned_candidate_screen,
				internal_candidates_as_admin_users,
				attach_inviews_report_to_regret_email,
				attach_inviews_report_to_successful_email,
				performance_measurement_enabled,
				hide_jobs_filter_from_candidate_side,
				hide_jobs_from_candidate_side,
				hide_my_jobs_from_candidate_side,
				suggest_interview_date,
				interview_evaluation_approval_enabled,
				evaluation_form_refill_enabled,
				can_fill_evaluation_before_time,
				enable_interviewer_suggested_dates,
				enable_automatic_detection_timezone,
				hiring_manager_suggesting_job,
				enable_salary_percentage_calculation,
				enable_onsite_offer_invitation,
				switch_to_cloudflare_recaptcha,
				enable_internal_job_publish_notification,
				prevent_agencies_from_adding_existing_candidates,
				show_residency_id,
				show_job_suggestions,
				evaluation_form_score,
				translations,
				enable_salary_range,
				rejected_offers_reshare_enabled,
				enable_recruiter_notification_on_offer_approval,
				show_org_structure_unit,
				separate_users_login_enabled,
				admin_login_hide_email_password,
				allow_skip_evaluation_question,
				number_of_vacancies,
				edit_job_on_publish,
				notify_candidate_once_moved,
				enable_contract_type,
				hide_comment_section_in_evaluation_form,
				notify_candidate,
				edit_job_on_request,
				comment_on_request_job,
				must_view_profile_before_action,
				enable_line_score_evaluation_form,
				matching_score_enabled,
				connect_org_structure_with_job_template,
				apply_new_agency_work_flow,
				show_last_org_unit_only_interview_easy_approval,
				custom_email_enabled,
				hide_org_easy_offer_approval,
				form_builder_email_trigger,
				vacancy_based_success_stage_restriction_enabled,
				microsoft_settings,
				social_media,
				national_id_length,
				number_of_decimals_digits_for_benefits,
				career_fair_enabled,
				password_life_time,
				picture_size,
				maximum_cv_upload_size,
				password_history,
				hide_evaluation_question_weight,
				upload_cv_expected_salary_percentage_range_enabled,
				evaluation_form_general_comments_required,
				outlook_provider_url,
				enable_automatic_years_of_experience_calculation,
				allow_hiring_managers_group_as_interviewers,
				hide_jobs_status_from_candidate_side,
				hide_job_request_action,
				registration_form_categories_enabled,
				restrict_job_post_visibility_by_registration_form,
				webex_settings,
				job_post_visibility,
				delegation_feature,
				enable_business_partner,
				disable_skills_validation,
				hide_expected_monthly_salary_for_internal_candidates,
				phone_default_country,
				company_website,
				prevent_adding_job_without_recruiter,
				job_vacancy_approver_cycle_enabled,
				approver_cycle_for_offer_requisition,
				automatic_parsing_cv_enabled,
				enable_cv_lookup_auto_population,
				on_hold_email_enabled,
				show_national_security_id,
				enable_share_with_client,
				enable_offer_expiration_date,
				checklist_composite_field_logic_enabled,
				linkedin_job_posting_settings,
				google_meet_settings,
				hiring_program_enabled,
				weighted_form_enabled,
				enable_candidate_suggested_interview_dates,
				enable_multi_period_joining_date_calendar,
				enable_auto_bcc_recruiters_on_candidate_emails,
				enable_print_interview_details,
				enable_salary_position,
				disable_export_pdf_in_view_file,
				disable_print_pdf_in_view_file,
				switch_exchange_currency_to_automatic_mode,
				enable_cv_confirmation_on_apply,
				enable_testing_mode,
				show_referred_candidates_from_candidate_side,
				shl_settings,
				enable_multi_level_approvals,
				share_rejection_reason_enabled,
				groq_ai_cv_parser,
				display_selected_documents_under_offer_enabled,
				selected_documents_under_offer,
				selected_evaluation_form_stages_under_offer,
				restrict_stage_modification_for_recruiters,
				reminder_working_days_management,
				selected_checklist_items_under_offer,
				ai_job_description_generator_enabled,
			} = websiteSettings;
			let formValue: any = {};
			this.isMultiEmployerEnable = {
				key: 'multi_employer_enabled',
				label: 'technical_settings.multi_employer_enabled',
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				config: {
					hideTopLabel: true,
					isSwitch: true,
					isDisabled: !!multi_employer_enabled,
					asButton: true,
				},
			};
			this.stageTemplatesEnabled = {
				key: 'stage_templates_enabled',
				label: 'technical_settings.stage_templates_enabled',
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				config: {
					labelClasses: 'font-weight-bold mx-1',
					hideTopLabel: true,
					isSwitch: true,
					isDisabled: !!multi_employer_enabled,
				},
			};

			if (websiteSettingsDefaultValues) {
				const {
					job_post_country_of_residence,
					job_post_nationality,
					job_post_sector,
					jobseeker_country_of_residence,
					jobseeker_nationality,
					job_post_city,
					jobseeker_sector,
					job_post_visa_status,
					interview_time_zone,
					job_post_minimum_education,
					job_post_job_type,
					job_seeker_preferred_currency,
				} = websiteSettingsDefaultValues || {};
				formValue = {
					job_post_country_of_residence: job_post_country_of_residence?._id,
					job_post_nationality: job_post_nationality?._id,
					job_post_sector: job_post_sector?._id,
					jobseeker_country_of_residence: jobseeker_country_of_residence?._id,
					jobseeker_nationality: jobseeker_nationality?._id,
					jobseeker_sector: jobseeker_sector?._id,
					job_post_city: job_post_city?._id,
					job_post_visa_status: job_post_visa_status?._id,
					interview_time_zone: interview_time_zone?._id,
					job_post_minimum_education: job_post_minimum_education?._id,
					job_post_job_type: job_post_job_type?._id,
					job_seeker_preferred_currency: job_seeker_preferred_currency?._id,
					groq_ai_cv_parser,
				};
			}

			formValue.password_life_time_excluded_users = [
				...this.websiteSettings.password_life_time_excluded_users.map((user: { user: User }) => {
					if (!this.passwordLifeTimeExceptedUsers.options?.some(option => option.key === user.user._id)) {
						this.passwordLifeTimeExceptedUsers.options?.push({
							id: -1,
							key: user?.user?._id,
							value: user?.user?.email,
						});
					}
					return user?.user?._id;
				}),
			];
			formValue.session_excluded_users = [
				...this.websiteSettings.session_excluded_users.map((user: { user: User }) => {
					if (!this.sessionsLimitationExceptedUsers.options?.some(option => option.key === user.user._id)) {
						this.sessionsLimitationExceptedUsers.options?.push({
							id: -1,
							key: user?.user?._id,
							value: user?.user?.email,
						});
					}
					return user?.user?._id;
				}),
			];
			formValue.multi_factor_authentication_excluded_users = this.setMultiFactorAuthenticationExcludedUsers();
			formValue.phone_default_country = phone_default_country?._id;
			formValue.show_national_id = show_national_id;
			formValue.show_routing_docs = show_routing_docs;
			formValue.job_seeker_can_see_current_process_stage = job_seeker_can_see_current_process_stage;
			formValue.enable_salary_scale_on_shortlist_candidate = enable_salary_scale_on_shortlist_candidate;
			formValue.enable_advanced_ai_matching = enable_advanced_ai_matching;
			formValue.enable_paid_job_applications = enable_paid_job_applications;
			formValue.job_seeker_can_reschedule_interview = job_seeker_can_reschedule_interview;
			formValue.jobseeker_view_enabled = jobseeker_view_enabled;
			formValue.enable_jobseeker_view_as_internal = enable_jobseeker_view_as_internal;
			this.enableJobseekerViewAsInternal = {
				...this.enableJobseekerViewAsInternal,
				value: enable_jobseeker_view_as_internal,
			};
			formValue.enable_all_applicants_score_view = enable_all_applicants_score_view;
			formValue.enable_interview_type_selection_for_hiring_manager = enable_interview_type_selection_for_hiring_manager;
			this.enableAllApplicantsScoreView = {
				...this.enableAllApplicantsScoreView,
				value: enable_all_applicants_score_view,
			};
			this.enabledInterviewTypeSelection.value = enable_interview_type_selection_for_hiring_manager;
			formValue.can_recruiter_accept_interview = can_recruiter_accept_interview;
			formValue.on_hold_email_enabled = on_hold_email_enabled;
			formValue.head_scripts = head_scripts;
			formValue.body_scripts = body_scripts;
			formValue.job_seeker_can_see_stages = job_seeker_can_see_stages;
			formValue.job_seeker_can_update_joining_date = job_seeker_can_update_joining_date;
			formValue.show_applications_by_hiring_manager = show_applications_by_hiring_manager;
			formValue.can_apply_candidate_to_job = can_apply_candidate_to_job;
			formValue.prevent_candidate_from_apply_more_than_job = prevent_candidate_from_apply_more_than_job;
			formValue.hidden_fields = hidden_fields;
			formValue.msteams_enabled = !!msteams_settings?.enabled;
			formValue.msteams_api_link = msteams_settings?.required_fields?.api_link;
			formValue.msteams_client_id = msteams_settings?.required_fields?.client_id;
			formValue.msteams_authority = msteams_settings?.required_fields?.authority;
			formValue.zoom_enabled = !!zoom_settings?.enabled;
			formValue.zoom_api_link = zoom_settings?.required_fields?.api_link;
			formValue.power_bi_enabled = power_bi_settings?.enabled;
			formValue.power_bi_api_key = power_bi_settings?.required_fields?.api_key;
			formValue.zoom_client_id = zoom_settings?.required_fields?.client_id;
			formValue.zoom_client_secret = zoom_settings?.required_fields?.client_secret;
			formValue.linkedin_job_posting_enabled = linkedin_job_posting_settings?.enabled;
			formValue.linkedin_job_posting_company_id = linkedin_job_posting_settings?.required_fields?.company_id;
			formValue.linkedin_job_posting_url = linkedin_job_posting_settings?.required_fields?.url;
			formValue.google_meet_enabled = !!google_meet_settings?.enabled;
			formValue.google_meet_client_id = google_meet_settings?.required_fields?.client_id;
			formValue.google_meet_client_secret = google_meet_settings?.required_fields?.client_secret;
			formValue.inviews_enabled = !!inviews_settings?.enabled;
			formValue.inviews_api_link = inviews_settings?.required_fields?.api_link;
			formValue.inviews_public_link = inviews_settings?.required_fields?.public_link;
			formValue.inviews_secret_key = inviews_settings?.required_fields?.secret_key;
			formValue.default_currency = default_currency_obj?._id;
			formValue.company_domain = company_domain || [];
			formValue.user_domain_restriction = user_domain_restriction || [];
			formValue.fake_emails_restriction = fake_emails_restriction || [];
			formValue.filter_by_org = filter_by_org;
			formValue.template_job_code_immutable = template_job_code_immutable;
			formValue.can_assign_recruiter = can_assign_recruiter;
			formValue.acceptance_reason_required = acceptance_reason_required;
			formValue.profile_action_automated = profile_action_automated;
			formValue.allow_move_to_previous_stage = allow_move_to_previous_stage;
			formValue.vacancy_based_success_stage_restriction_enabled = vacancy_based_success_stage_restriction_enabled;
			formValue.ability_to_show_is_ex_employee = ability_to_show_is_ex_employee;
			formValue.login_and_signup_section_visibility = login_and_signup_section_visibility;
			formValue.token_refresh_enabled = token_refresh_enabled;
			this.defaultNumberOfTimeTokenExpired.answer = [
				token_expiry_time?.toString() || SESSION_TIMEOUT_PERIOD + '',
			];
			formValue.default_language = default_language;
			formValue.targeted_org_structure_enabled = targeted_org_structure_enabled;
			formValue.add_job = add_job;
			formValue.show_nominee_section = show_nominee_section;
			formValue.show_full_job_details = show_full_job_details;
			formValue.hide_salary_scale = hide_salary_scale;
			formValue.hide_salary_expectations_in_shared_applicants = !!hide_salary_expectations_in_shared_applicants;
			formValue.display_salary_scale_in_shared_applications = !!display_salary_scale_in_shared_applications;
			formValue.multi_factor_authentication = multi_factor_authentication;
			formValue.enable_multi_factor_authentication_through_email = enable_multi_factor_authentication_through_email;
			formValue.limited_sessions = limited_sessions;
			formValue.password_life_time_enabled = password_life_time_enabled;
			formValue.logo_redirect_url = logo_redirect_url;
			formValue.enable_logo_redirect = !!enable_logo_redirect;
			this.isPasswordLifeTimeEnabled = password_life_time_enabled;
			this.switchPasswordUsersEnability(this.isPasswordLifeTimeEnabled);
			formValue.show_candidate_document = show_candidate_document;
			formValue.internal_database = !!internal_database;
			formValue.enable_internal_data_hub = enable_internal_data_hub;
			formValue.enable_banned_candidate_screen = enable_banned_candidate_screen;
			formValue.internal_candidates_as_admin_users = internal_candidates_as_admin_users;
			formValue.attach_inviews_report_to_regret_email = attach_inviews_report_to_regret_email;
			formValue.attach_inviews_report_to_successful_email = attach_inviews_report_to_successful_email;
			this.performanceMeasurementEnabled = {
				...this.performanceMeasurementEnabled,
				value: performance_measurement_enabled,
			};
			formValue.hide_jobs_filter_from_candidate_side = hide_jobs_filter_from_candidate_side;
			formValue.hide_jobs_from_candidate_side = hide_jobs_from_candidate_side;
			formValue.hide_my_jobs_from_candidate_side = hide_my_jobs_from_candidate_side;
			formValue.show_candidate_document = show_candidate_document;
			formValue.suggest_interview_date = suggest_interview_date;
			formValue.interview_evaluation_approval_enabled = interview_evaluation_approval_enabled;
			formValue.evaluation_form_refill_enabled = evaluation_form_refill_enabled;
			formValue.can_fill_evaluation_before_time = can_fill_evaluation_before_time;
			formValue.enable_interviewer_suggested_dates = enable_interviewer_suggested_dates;
			formValue.enable_automatic_detection_timezone = enable_automatic_detection_timezone;
			formValue.stage_templates_enabled = stage_templates_enabled;
			formValue.hiring_manager_suggesting_job = hiring_manager_suggesting_job;
			formValue.enable_salary_percentage_calculation = enable_salary_percentage_calculation;
			formValue.enable_onsite_offer_invitation = enable_onsite_offer_invitation;
			formValue.prevent_adding_job_without_recruiter = prevent_adding_job_without_recruiter;
			formValue.switch_to_cloudflare_recaptcha = switch_to_cloudflare_recaptcha;
			formValue.approver_cycle_for_offer_requisition = !!approver_cycle_for_offer_requisition;
			formValue.enable_internal_job_publish_notification = enable_internal_job_publish_notification;
			formValue.prevent_agencies_from_adding_existing_candidates = prevent_agencies_from_adding_existing_candidates;
			formValue.show_residency_id = !show_residency_id;
			formValue.show_job_suggestions = show_job_suggestions;
			formValue.evaluation_form_score = evaluation_form_score;
			formValue.company_name_en = translations[LANGUAGE.EN.toUpperCase()].company_name;
			formValue.company_name_ar = translations[LANGUAGE.AR.toUpperCase()].company_name;
			formValue.company_website = company_website;
			formValue.enable_salary_range = enable_salary_range;
			formValue.rejected_offers_reshare_enabled = rejected_offers_reshare_enabled;
			formValue.enable_recruiter_notification_on_offer_approval = enable_recruiter_notification_on_offer_approval;
			formValue.show_org_structure_unit = show_org_structure_unit;
			formValue.separate_users_login_enabled = separate_users_login_enabled;
			formValue.admin_login_hide_email_password = admin_login_hide_email_password;
			formValue.allow_skip_evaluation_question = allow_skip_evaluation_question;
			formValue.number_of_vacancies = number_of_vacancies;
			formValue.token_expiry_time = token_expiry_time;
			formValue.edit_job_on_publish = edit_job_on_publish;
			formValue.notify_candidate_once_moved = notify_candidate_once_moved;
			formValue.multi_employer_enabled = !!multi_employer_enabled;
			formValue.enable_contract_type = enable_contract_type;
			formValue.hide_comment_section_in_evaluation_form = hide_comment_section_in_evaluation_form;
			formValue.notify_candidate = notify_candidate;
			formValue.edit_job_on_request = edit_job_on_request;
			formValue.comment_on_request_job = comment_on_request_job;
			formValue.must_view_profile_before_action = must_view_profile_before_action;
			formValue.enable_line_score_evaluation_form = enable_line_score_evaluation_form;
			formValue.matching_score_enabled = matching_score_enabled;
			formValue.connect_org_structure_with_job_template = connect_org_structure_with_job_template;
			formValue.apply_new_agency_work_flow = apply_new_agency_work_flow;
			formValue.show_last_org_unit_only_interview_easy_approval = show_last_org_unit_only_interview_easy_approval;
			formValue.custom_email_enabled = custom_email_enabled;
			formValue.hide_org_easy_offer_approval = hide_org_easy_offer_approval;
			formValue.form_builder_email_trigger = form_builder_email_trigger;
			formValue.microsoft_enabled = !!microsoft_settings?.enabled;
			formValue.microsoft_api_link = microsoft_settings?.required_fields?.api_link;
			formValue.microsoft_scope = microsoft_settings?.required_fields?.scope;
			formValue.microsoft_client_id = microsoft_settings?.required_fields?.client_id;
			formValue.microsoft_client_secret = microsoft_settings?.required_fields?.client_secret;
			formValue.microsoft_send_interview_time = microsoft_settings?.required_fields?.send_interview_time;
			this.socialMediaFormGroupValue = social_media;
			formValue.national_id_length = national_id_length?.toString();
			formValue.number_of_decimals_digits_for_benefits = number_of_decimals_digits_for_benefits?.toString();
			formValue.career_fair_enabled = career_fair_enabled;
			formValue.password_life_time = password_life_time?.toString() || '0';
			formValue.picture_size = picture_size?.toString() || '1';
			formValue.maximum_cv_upload_size = maximum_cv_upload_size?.toString() || '3';
			this.passwordLifeTime.answer = [picture_size?.toString() || '0'];
			this.limitedSessions.answer = [limited_sessions?.toString()];
			this.enablePasswordLifeTime.answer = [password_life_time_enabled?.toString()];
			formValue.numberOfPasswords = password_history?.toString() || 0 + '';
			this.NationalIdLength.answer = [national_id_length?.toString()];
			this.numberOfDecimalsDigitsForBenefits.answer = [number_of_decimals_digits_for_benefits?.toString()];
			this.logoRedirectUrl.answer = [logo_redirect_url?.toString()];
			this.numberOfPasswords.answer = [password_history?.toString() || 0 + ''];
			this.evaluationFormRefillEnabled.value = evaluation_form_refill_enabled;
			this.enableFivePointsEvaluationQuestionFields.value = enable_line_score_evaluation_form;
			formValue.hide_evaluation_question_weight = hide_evaluation_question_weight;
			formValue.upload_cv_expected_salary_percentage_range_enabled = upload_cv_expected_salary_percentage_range_enabled;
			formValue.evaluation_form_general_comments_required = evaluation_form_general_comments_required;
			formValue.outlook_provider_url = outlook_provider_url;
			formValue.enable_automatic_years_of_experience_calculation = enable_automatic_years_of_experience_calculation;
			formValue.allow_hiring_managers_group_as_interviewers = allow_hiring_managers_group_as_interviewers;
			formValue.hide_jobs_status_from_candidate_side = hide_jobs_status_from_candidate_side;
			formValue.hide_job_request_action = hide_job_request_action;
			formValue.registration_form_categories_enabled = registration_form_categories_enabled;
			formValue.restrict_job_post_visibility_by_registration_form = restrict_job_post_visibility_by_registration_form;
			formValue.webex_enabled = !!webex_settings?.enabled;
			formValue.webex_api_link = webex_settings?.required_fields?.api_link;
			formValue.webex_client_id = webex_settings?.required_fields?.client_id;
			formValue.webex_client_secret = webex_settings?.required_fields?.client_secret;
			formValue.webex_scope = webex_settings?.required_fields?.scope;
			formValue.job_post_visibility = job_post_visibility;
			formValue.delegation_feature = delegation_feature;
			formValue.enable_business_partner = enable_business_partner;
			formValue.disable_skills_validation = disable_skills_validation;
			formValue.hide_expected_monthly_salary_for_internal_candidates = hide_expected_monthly_salary_for_internal_candidates;
			formValue.job_vacancy_approver_cycle_enabled = job_vacancy_approver_cycle_enabled;
			formValue.automatic_parsing_cv_enabled = automatic_parsing_cv_enabled;
			formValue.enable_cv_lookup_auto_population = !!enable_cv_lookup_auto_population;
			formValue.show_national_security_id = !show_national_security_id;
			formValue.enable_share_with_client = enable_share_with_client;
			formValue.enable_offer_expiration_date = !!enable_offer_expiration_date;
			formValue.checklist_composite_field_logic_enabled = !!checklist_composite_field_logic_enabled;
			formValue.hiring_program_enabled = hiring_program_enabled;
			formValue.enable_multi_period_joining_date_calendar = enable_multi_period_joining_date_calendar;
			formValue.enable_auto_bcc_recruiters_on_candidate_emails = !!enable_auto_bcc_recruiters_on_candidate_emails;
			formValue.weighted_form_enabled = weighted_form_enabled;
			formValue.enable_candidate_suggested_interview_dates = enable_candidate_suggested_interview_dates;
			formValue.enable_print_interview_details = enable_print_interview_details;
			formValue.enable_salary_position = enable_salary_position;
			formValue.disable_export_pdf_in_view_file = !!disable_export_pdf_in_view_file;
			formValue.disable_print_pdf_in_view_file = !!disable_print_pdf_in_view_file;
			formValue.switch_exchange_currency_to_automatic_mode = switch_exchange_currency_to_automatic_mode;
			formValue.enable_cv_confirmation_on_apply = enable_cv_confirmation_on_apply;
			formValue.enable_testing_mode = enable_testing_mode;
			formValue.show_referred_candidates_from_candidate_side = show_referred_candidates_from_candidate_side;
			formValue.enable_multi_level_approvals = enable_multi_level_approvals;
			formValue.share_rejection_reason_enabled = share_rejection_reason_enabled;
			this.setShlSettingsFormValues({ formValue, shlSettings: shl_settings });
			formValue.display_selected_documents_under_offer_enabled = display_selected_documents_under_offer_enabled;
			formValue.restrict_stage_modification_for_recruiters = restrict_stage_modification_for_recruiters;
			formValue.enable_reminder_working_days_management = reminder_working_days_management?.enabled;
			formValue.ai_job_description_generator_enabled = ai_job_description_generator_enabled;
			if (reminder_working_days_management?.excluded_days?.length) {
				this.selectSpecificDaysToSkipReminders.answer = reminder_working_days_management.excluded_days.map(
					dayIndex => dayIndex?.toString(),
				);
			}
			if (reminder_working_days_management?.excluded_dates) {
				this.updateSelectSpecificDatesConfig({
					selectedDates: this.joiningDateFieldService.convertFromSelectedDateToSelectedDates({
						selectedDates: reminder_working_days_management.excluded_dates as SelectedDate[],
					}),
				});
			}
			this.ref.detectChanges();
			this.formGroup.patchValue(formValue);
			this.selectedDocumentsUnderOffer = {
				...this.selectedDocumentsUnderOffer,
				answer: selected_documents_under_offer,
			};
			if (selected_checklist_items_under_offer?.length) {
				this.assignSelectedChecklistItemsOptions({ selected_checklist_items_under_offer });
			}
			this.formGroup.patchValue({
				selected_evaluation_form_stages_under_offer,
			});
			this.documentsUnderOfferEnabledChanged({ value: display_selected_documents_under_offer_enabled });
			this.selectedDocumentsUnderOfferChanged({ value: selected_documents_under_offer });
			this.companyDomain = {
				...this.companyDomain,
				options: company_domain?.map(domain => {
					return {
						_id: domain,
						option: domain,
					};
				}),
			};
			this.signUpDomainRestriction = {
				...this.signUpDomainRestriction,
				options: user_domain_restriction?.map(domain => {
					return {
						_id: domain,
						option: domain,
					};
				}),
			};
			this.fakeEmailsRestriction = {
				...this.fakeEmailsRestriction,
				options: fake_emails_restriction?.map(domain => {
					return {
						_id: domain,
						option: domain,
					};
				}),
			};
			if (formValue.job_post_country_of_residence) {
				this.selectedCountryId = formValue.job_post_country_of_residence;
				this.getCitiesList();
			}
			this.showEnableLineScoreEvaluationForm = formValue.evaluation_form_score !== DEFAULT_EVALUATION_FORM_SCORE;
			this.evaluationFormScoreNumber = formValue.evaluation_form_score;
			this.loadTimeZones();
			this.setupFormInputsOptions(websiteSettings);

			if (!hiring_manager_suggesting_job) {
				this.formGroup.controls?.[this.hideJobRequestAction.key].disable();
			}

			if (formValue.enable_multi_factor_authentication_through_email) {
				this.multiFactorAuthenticationUserTypes = {
					...this.multiFactorAuthenticationUserTypes,
					answer: multi_factor_authentication_through_email_user_types,
				};
			}
		});
	}

	loadUsersEmails(term?: string): Observable<UsersEmailsData> {
		return this.technicalSettingsService.getSystemUsersEmails(term);
	}

	loadSectors(type: string, term?: string): Observable<List> {
		return this.listService.getList(apiPaths.admin.dropdownValues.sectors, { name: term }, type);
	}

	loadCountries(type: string, term?: string): Observable<List> {
		return this.listService.getList(apiPaths.admin.dropdownValues.countries, { name: term }, type);
	}

	loadVisaStatus(type: string, term?: string): Observable<List> {
		return this.listService.getList(apiPaths.admin.dropdownValues.visaStatuses, { name: term }, type);
	}

	countryCleared(): void {
		this.formGroup.controls.job_post_city?.patchValue(null);
		this.jobPostCity.options = [];
	}

	getCitiesList(searchQuery: any = ''): void {
		const userCity: City = this.websiteSettings.default_values?.job_post_city;
		if (this.selectedCountryId) {
			this.countriesAndCitiesService
				.getCitiesList(
					this.selectedCountryId,
					{ name: searchQuery?.data?.term },
					DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
				)
				.subscribe((data: any) => {
					if (userCity && userCity.country === this.selectedCountryId) {
						const userCityExist = data.docs.some((city: { _id: any }) => city._id === userCity._id);
						if (!userCityExist) {
							data.docs.unshift({
								...userCity,
							});
						}
					}

					this.jobPostCity.options = populateDropDownItems(data.docs);
				});
		}
	}

	loadTimeZones(): void {
		this.timezonesService.loadTimeZones().subscribe(data => {
			this.interviewTimeZone.options = data.map((timezone, index) => {
				return {
					id: index,
					key: timezone._id,
					value: this.translateService.instant(`interview.timezone.${timezone.name}`),
				};
			});
		});
	}
	loadCurrencies(term: string = ''): Observable<List> {
		return this.currenciesService.getAllCurrencies({ name: term });
	}

	dropdownSearched(event: any, input: InputBase): void {
		let loadData: Observable<any> = new Observable();
		let optionValueKey = '';
		switch (input.key) {
			case this.phoneDefaultCountry.key:
				loadData = this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER, event.data.term);
				break;
			case this.jobSeekerCountryOfResidence.key:
				loadData = this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER, event.data.term);
				break;
			case this.jobSeekerNationality.key:
				loadData = this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER, event.data.term);
				break;
			case this.jobSeekerSector.key:
				loadData = this.loadSectors(DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER, event.data.term);
				break;
			case this.jobPostCountryOfResidence.key:
				loadData = this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_POST, event.data.term);
				break;
			case this.jobPostNationality.key:
				loadData = this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_POST, event.data.term);
				break;
			case this.jobPostSector.key:
				loadData = this.loadSectors(DROPDOWN_VALUES_SECTION_TYPES.JOB_POST, event.data.term);
				break;
			case this.defaultCurrency.key:
			case this.jobSeekerPreferredCurrency.key:
				loadData = this.loadCurrencies(event.data.term);
				break;
			case this.passwordLifeTimeExceptedUsers.key:
				loadData = this.loadUsersEmails(event.data.term);
				optionValueKey = 'email';
				break;
			case this.sessionsLimitationExceptedUsers.key:
				loadData = this.loadUsersEmails(event.data.term);
				optionValueKey = 'email';
				break;
			case this.multiFactorAuthenticationExcludedUsers.key:
				loadData = this.loadUsersEmails(event.data.term);
				optionValueKey = 'email';
				break;
			case this.jobPostMinimumEducation.key:
				loadData = this.loadMinimumEducation({
					type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
					term: event.data.term,
				});
				break;
			case this.jobPostJobType.key:
				loadData = this.loadJobTypes({
					type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
					term: event.data.term,
				});
				break;
			default:
				break;
		}
		loadData.subscribe(data => {
			input.options =
				optionValueKey !== 'email'
					? populateDropDownItems(data.docs)
					: populateDropDownItems(data.docs, 'email');
		});
	}

	countryChanged(event: any): void {
		this.selectedCountryId = event.id;
		if (this.selectedCountryId) {
			// reset cities and universities
			this.formGroup.controls.job_post_city?.patchValue(null);
			this.getCitiesList();
		}
	}

	formSubmitted(): void {
		const formGroup = this.formGroup;
		formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (formGroup.valid && this.isMeetingFormValid) {
			const {
				job_post_country_of_residence,
				job_post_nationality,
				job_post_sector,
				jobseeker_country_of_residence,
				jobseeker_nationality,
				jobseeker_sector,
				job_post_city,
				job_post_visa_status,
				interview_time_zone,
				job_post_minimum_education,
				hidden_fields,
				phone_default_country,
				show_national_id,
				show_routing_docs,
				job_seeker_can_see_stages,
				job_seeker_can_see_current_process_stage,
				enable_salary_scale_on_shortlist_candidate,
				enable_advanced_ai_matching,
				enable_paid_job_applications,
				job_seeker_can_reschedule_interview,
				jobseeker_view_enabled,
				enable_jobseeker_view_as_internal,
				job_seeker_can_update_joining_date,
				job_seeker_preferred_currency,
				show_applications_by_hiring_manager,
				can_assign_recruiter,
				prevent_candidate_from_apply_more_than_job,
				can_apply_candidate_to_job,
				msteams_enabled,
				zoom_enabled,
				power_bi_enabled,
				inviews_enabled,
				default_currency,
				head_scripts,
				body_scripts,
				currency_exchange_url,
				currency_exchange_key,
				filter_by_org,
				template_job_code_immutable,
				acceptance_reason_required,
				profile_action_automated,
				can_recruiter_accept_interview,
				allow_move_to_previous_stage,
				ability_to_show_is_ex_employee,
				login_and_signup_section_visibility,
				token_refresh_enabled,
				default_language,
				targeted_org_structure_enabled,
				add_job,
				show_nominee_section,
				show_full_job_details,
				multi_factor_authentication,
				enable_multi_factor_authentication_through_email,
				multi_factor_authentication_through_email_user_types,
				limited_sessions,
				password_life_time_enabled,
				logo_redirect_url,
				enable_logo_redirect,
				show_candidate_document,
				internal_database,
				enable_internal_data_hub,
				enable_banned_candidate_screen,
				internal_candidates_as_admin_users,
				attach_inviews_report_to_regret_email,
				attach_inviews_report_to_successful_email,
				performance_measurement_enabled,
				hide_jobs_filter_from_candidate_side,
				show_job_suggestions,
				hide_my_jobs_from_candidate_side,
				suggest_interview_date,
				interview_evaluation_approval_enabled,
				evaluation_form_refill_enabled,
				can_fill_evaluation_before_time,
				enable_interviewer_suggested_dates,
				enable_automatic_detection_timezone,
				stage_templates_enabled,
				hiring_manager_suggesting_job,
				enable_salary_percentage_calculation,
				switch_to_cloudflare_recaptcha,
				enable_internal_job_publish_notification,
				prevent_agencies_from_adding_existing_candidates,
				show_national_security_id,
				enable_share_with_client,
				show_residency_id,
				enable_onsite_offer_invitation,
				evaluation_form_score,
				hide_jobs_from_candidate_side,
				company_website,
				enable_salary_range,
				rejected_offers_reshare_enabled,
				enable_recruiter_notification_on_offer_approval,
				hide_salary_scale,
				hide_salary_expectations_in_shared_applicants,
				display_salary_scale_in_shared_applications,
				show_org_structure_unit,
				separate_users_login_enabled,
				admin_login_hide_email_password,
				notify_candidate,
				enable_contract_type,
				edit_job_on_publish,
				notify_candidate_once_moved,
				hide_comment_section_in_evaluation_form,
				enable_line_score_evaluation_form,
				number_of_vacancies,
				comment_on_request_job,
				must_view_profile_before_action,
				matching_score_enabled,
				job_post_visibility,
				connect_org_structure_with_job_template,
				apply_new_agency_work_flow,
				show_last_org_unit_only_interview_easy_approval,
				custom_email_enabled,
				hide_org_easy_offer_approval,
				form_builder_email_trigger,
				vacancy_based_success_stage_restriction_enabled,
				edit_job_on_request,
				password_life_time,
				picture_size,
				maximum_cv_upload_size,
				session_excluded_users,
				national_id_length,
				number_of_decimals_digits_for_benefits,
				allow_skip_evaluation_question,
				career_fair_enabled,
				microsoft_enabled,
				microsoft_api_link,
				microsoft_scope,
				microsoft_client_id,
				microsoft_client_secret,
				microsoft_send_interview_time,
				hide_evaluation_question_weight,
				multi_employer_enabled,
				upload_cv_expected_salary_percentage_range_enabled,
				evaluation_form_general_comments_required,
				token_expiry_time,
				outlook_provider_url,
				enable_automatic_years_of_experience_calculation,
				allow_hiring_managers_group_as_interviewers,
				hide_jobs_status_from_candidate_side,
				hide_job_request_action,
				restrict_job_post_visibility_by_registration_form,
				registration_form_categories_enabled,
				webex_enabled,
				webex_api_link,
				webex_client_id,
				webex_client_secret,
				webex_scope,
				company_name_ar,
				company_name_en,
				delegation_feature,
				enable_business_partner,
				numberOfPasswords,
				on_hold_email_enabled,
				disable_skills_validation,
				hide_expected_monthly_salary_for_internal_candidates,
				job_vacancy_approver_cycle_enabled,
				prevent_adding_job_without_recruiter,
				approver_cycle_for_offer_requisition,
				automatic_parsing_cv_enabled,
				enable_cv_lookup_auto_population,
				job_post_job_type,
				enable_offer_expiration_date,
				checklist_composite_field_logic_enabled,
				linkedin_job_posting_enabled,
				google_meet_enabled,
				hiring_program_enabled,
				enable_multi_period_joining_date_calendar,
				enable_auto_bcc_recruiters_on_candidate_emails,
				weighted_form_enabled,
				enable_all_applicants_score_view,
				enable_interview_type_selection_for_hiring_manager,
				enable_candidate_suggested_interview_dates,
				enable_print_interview_details,
				enable_salary_position,
				disable_export_pdf_in_view_file,
				disable_print_pdf_in_view_file,
				switch_exchange_currency_to_automatic_mode,
				enable_cv_confirmation_on_apply,
				enable_testing_mode,
				show_referred_candidates_from_candidate_side,
				shl_enabled,
				enable_multi_level_approvals,
				share_rejection_reason_enabled,
				groq_ai_cv_parser,
				display_selected_documents_under_offer_enabled,
				selected_documents_under_offer,
				selected_evaluation_form_stages_under_offer,
				restrict_stage_modification_for_recruiters,
				enable_reminder_working_days_management,
				select_specific_days_to_skip_reminders,
				selected_checklist_items_under_offer,
				ai_job_description_generator_enabled,
			} = this.formGroup.value;

			const {
				msteams_api_link,
				msteams_client_id,
				msteams_authority,
				zoom_api_link,
				zoom_client_id,
				zoom_client_secret,
				inviews_api_link,
				inviews_public_link,
				inviews_secret_key,
				company_domain,
				user_domain_restriction,
				fake_emails_restriction,
				password_life_time_excluded_users,
				multi_factor_authentication_excluded_users,
				linkedin_job_posting_company_id,
				linkedin_job_posting_url,
				google_meet_client_id,
				google_meet_client_secret,
				shl_api_link,
				shl_code,
				shl_password,
				shl_pushback_base_url,
			} = this.formGroup.getRawValue();

			this.isSubmitting = true;
			const body = {
				default_values: {
					...(job_post_country_of_residence && { job_post_country_of_residence }),

					...(job_post_nationality && {
						job_post_nationality,
					}),
					...(job_post_sector && {
						job_post_sector,
					}),
					...(jobseeker_country_of_residence && {
						jobseeker_country_of_residence,
					}),
					...(jobseeker_nationality && {
						jobseeker_nationality,
					}),
					...(jobseeker_sector && {
						jobseeker_sector,
					}),
					...(job_post_city && {
						job_post_city,
					}),
					...(job_post_visa_status && {
						job_post_visa_status,
					}),
					...(interview_time_zone && {
						interview_time_zone,
					}),
					...(job_post_minimum_education && {
						job_post_minimum_education,
					}),
					...(job_post_job_type && {
						job_post_job_type,
					}),
					...(job_seeker_preferred_currency && {
						job_seeker_preferred_currency,
					}),
				},
				hidden_fields: hidden_fields?.map((item: any) => {
					return item.label || item;
				}),
				...(phone_default_country && {
					phone_default_country,
				}),
				show_national_id: show_national_id || false,
				show_routing_docs: show_routing_docs || false,
				job_seeker_can_see_stages: job_seeker_can_see_stages || false,
				job_seeker_can_see_current_process_stage: job_seeker_can_see_current_process_stage || false,
				enable_salary_scale_on_shortlist_candidate: enable_salary_scale_on_shortlist_candidate || false,
				enable_advanced_ai_matching,
				enable_paid_job_applications,
				job_seeker_can_reschedule_interview: job_seeker_can_reschedule_interview || false,
				jobseeker_view_enabled: jobseeker_view_enabled || false,
				enable_all_applicants_score_view: (weighted_form_enabled && enable_all_applicants_score_view) || false,
				enable_interview_type_selection_for_hiring_manager:
					!!(suggest_interview_date && enable_interview_type_selection_for_hiring_manager) || false,
				enable_jobseeker_view_as_internal:
					(jobseeker_view_enabled && enable_jobseeker_view_as_internal) || false,
				job_seeker_can_update_joining_date: !!job_seeker_can_update_joining_date,
				show_applications_by_hiring_manager,
				can_assign_recruiter: can_assign_recruiter || false,
				prevent_candidate_from_apply_more_than_job: prevent_candidate_from_apply_more_than_job || false,
				can_apply_candidate_to_job,
				msteams_enabled,
				msteams_api_link,
				msteams_client_id,
				msteams_authority,
				power_bi_enabled,
				zoom_enabled,
				zoom_api_link,
				zoom_client_id,
				zoom_client_secret,
				inviews_enabled,
				inviews_api_link,
				inviews_public_link,
				inviews_secret_key,
				default_currency,
				linkedin_job_posting_enabled,
				linkedin_job_posting_company_id,
				google_meet_enabled,
				google_meet_client_id,
				google_meet_client_secret,
				...(head_scripts && {
					head_scripts,
				}),
				...(body_scripts && {
					body_scripts,
				}),
				currency_exchange_url,
				currency_exchange_key,
				company_domain: company_domain?.map((domain: string | { label: string }) => {
					if (typeof domain === 'string') {
						return domain;
					}
					return domain.label;
				}),
				user_domain_restriction: user_domain_restriction?.map((domain: string | { label: string }) => {
					if (typeof domain === 'string') {
						return domain;
					}
					return domain.label;
				}),
				fake_emails_restriction: fake_emails_restriction?.map((domain: string | { label: string }) => {
					if (typeof domain === 'string') {
						return domain;
					}
					return domain.label;
				}),
				filter_by_org,
				template_job_code_immutable,
				acceptance_reason_required,
				profile_action_automated,
				can_recruiter_accept_interview: can_recruiter_accept_interview || false,
				allow_move_to_previous_stage,
				ability_to_show_is_ex_employee,
				login_and_signup_section_visibility,
				token_refresh_enabled: !!token_refresh_enabled,
				default_language,
				targeted_org_structure_enabled,
				add_job,
				show_nominee_section,
				show_full_job_details,
				multi_factor_authentication,
				enable_multi_factor_authentication_through_email,
				multi_factor_authentication_through_email_user_types,
				limited_sessions,
				password_life_time_enabled,
				logo_redirect_url,
				enable_logo_redirect,
				social_media: this.socialMediaFormGroupValue,
				online_meeting: this.meetingSetting,
				show_candidate_document,
				internal_database,
				enable_internal_data_hub,
				enable_banned_candidate_screen,
				internal_candidates_as_admin_users,
				attach_inviews_report_to_regret_email,
				attach_inviews_report_to_successful_email,
				performance_measurement_enabled: !!performance_measurement_enabled,
				hide_jobs_filter_from_candidate_side: !!hide_jobs_filter_from_candidate_side,
				show_job_suggestions: !!show_job_suggestions,
				hide_my_jobs_from_candidate_side: !!hide_my_jobs_from_candidate_side,
				suggest_interview_date,
				interview_evaluation_approval_enabled: !!interview_evaluation_approval_enabled,
				evaluation_form_refill_enabled:
					!!interview_evaluation_approval_enabled && !!evaluation_form_refill_enabled,
				can_fill_evaluation_before_time: !!can_fill_evaluation_before_time,
				enable_interviewer_suggested_dates: !!enable_interviewer_suggested_dates,
				enable_automatic_detection_timezone: !!enable_automatic_detection_timezone,
				stage_templates_enabled: !!stage_templates_enabled,
				hiring_manager_suggesting_job: !!hiring_manager_suggesting_job,
				enable_salary_percentage_calculation: !!enable_salary_percentage_calculation,
				switch_to_cloudflare_recaptcha: !!switch_to_cloudflare_recaptcha,
				enable_internal_job_publish_notification: !!enable_internal_job_publish_notification,
				prevent_agencies_from_adding_existing_candidates: !!prevent_agencies_from_adding_existing_candidates,
				show_national_security_id: !show_national_security_id,
				enable_share_with_client,
				show_residency_id: !show_residency_id,
				enable_onsite_offer_invitation: !!enable_onsite_offer_invitation,
				evaluation_form_score: evaluation_form_score + '',
				hide_jobs_from_candidate_side: !!hide_jobs_from_candidate_side,
				company_website,
				enable_salary_range,
				rejected_offers_reshare_enabled,
				enable_recruiter_notification_on_offer_approval,
				hide_salary_scale,
				hide_salary_expectations_in_shared_applicants,
				display_salary_scale_in_shared_applications,
				show_org_structure_unit,
				separate_users_login_enabled,
				admin_login_hide_email_password: !!admin_login_hide_email_password,
				notify_candidate,
				enable_contract_type,
				edit_job_on_publish: !!edit_job_on_publish,
				notify_candidate_once_moved: !!notify_candidate_once_moved,
				hide_comment_section_in_evaluation_form: !!hide_comment_section_in_evaluation_form,
				enable_candidate_suggested_interview_dates: !!enable_candidate_suggested_interview_dates,
				enable_line_score_evaluation_form: this.showEnableLineScoreEvaluationForm
					? !!enable_line_score_evaluation_form
					: false,
				...(!!number_of_vacancies && {
					number_of_vacancies,
				}),
				comment_on_request_job,
				must_view_profile_before_action,
				matching_score_enabled,
				job_post_visibility,
				connect_org_structure_with_job_template,
				apply_new_agency_work_flow,
				show_last_org_unit_only_interview_easy_approval,
				custom_email_enabled,
				hide_org_easy_offer_approval,
				form_builder_email_trigger,
				vacancy_based_success_stage_restriction_enabled,
				edit_job_on_request,
				password_life_time,
				picture_size,
				maximum_cv_upload_size,
				password_life_time_excluded_users,
				session_excluded_users,
				multi_factor_authentication_excluded_users,
				...(!!national_id_length && {
					national_id_length,
				}),
				number_of_decimals_digits_for_benefits: number_of_decimals_digits_for_benefits
					? number_of_decimals_digits_for_benefits
					: 2,
				allow_skip_evaluation_question,
				career_fair_enabled,
				password_history: numberOfPasswords,
				microsoft_enabled,
				microsoft_api_link,
				microsoft_scope,
				microsoft_client_id,
				microsoft_client_secret,
				microsoft_send_interview_time,
				hide_evaluation_question_weight,
				multi_employer_enabled: !!multi_employer_enabled,
				upload_cv_expected_salary_percentage_range_enabled,
				evaluation_form_general_comments_required,
				token_expiry_time: !!token_refresh_enabled ? token_expiry_time : SESSION_TIMEOUT_PERIOD,
				outlook_provider_url,
				enable_automatic_years_of_experience_calculation,
				allow_hiring_managers_group_as_interviewers,
				hide_jobs_status_from_candidate_side,
				hide_job_request_action,
				restrict_job_post_visibility_by_registration_form,
				registration_form_categories_enabled,
				webex_enabled,
				webex_api_link,
				webex_client_id,
				webex_client_secret,
				webex_scope,

				translations: {
					[LANGUAGE.AR.toUpperCase()]: { company_name: company_name_ar },
					[LANGUAGE.EN.toUpperCase()]: { company_name: company_name_en },
				},
				delegation_feature,
				enable_business_partner,
				on_hold_email_enabled,
				disable_skills_validation,
				hide_expected_monthly_salary_for_internal_candidates,
				job_vacancy_approver_cycle_enabled,
				prevent_adding_job_without_recruiter,
				approver_cycle_for_offer_requisition,
				automatic_parsing_cv_enabled,
				enable_cv_lookup_auto_population,
				hiring_program_enabled,
				enable_multi_period_joining_date_calendar,
				enable_auto_bcc_recruiters_on_candidate_emails,
				enable_offer_expiration_date,
				checklist_composite_field_logic_enabled,
				weighted_form_enabled,
				enable_print_interview_details,
				enable_salary_position,
				disable_export_pdf_in_view_file,
				disable_print_pdf_in_view_file,
				switch_exchange_currency_to_automatic_mode,
				enable_testing_mode,
				enable_cv_confirmation_on_apply,
				show_referred_candidates_from_candidate_side,
				shl_enabled,
				shl_api_link,
				shl_code,
				shl_password,
				shl_pushback_base_url,
				enable_multi_level_approvals,
				groq_ai_cv_parser,
				linkedin_job_posting_url,
				share_rejection_reason_enabled,
				display_selected_documents_under_offer_enabled,
				selected_documents_under_offer,
				selected_evaluation_form_stages_under_offer,

				restrict_stage_modification_for_recruiters,
				reminder_working_days_management: {
					enabled: enable_reminder_working_days_management,
					excluded_days: select_specific_days_to_skip_reminders,
					excluded_dates: Object.values(this.selectSpecificDatesToSkipReminders.config?.selectedDates || {}),
				},
				selected_checklist_items_under_offer,
				ai_job_description_generator_enabled,
			};
			this.technicalSettingsService.setTechnicalSettings(body).subscribe(
				() => {
					// in order to update observable
					this.getWebsiteSettings();
					this.toastService.show(this.translateService.instant('technical_settings.submitted_successfully'), {
						classname: 'bg-success text-light',
					});
					this.isSubmitting = false;
				},
				() => {
					this.isSubmitting = false;
				},
			);
		}
	}

	enablePasswordLifeTimeInputs(event: boolean): void {
		this.isPasswordLifeTimeEnabled = event;
		this.switchPasswordUsersEnability(this.isPasswordLifeTimeEnabled);
	}

	switchPasswordUsersEnability(status: boolean): void {
		if (!status) {
			this.formGroup.controls[this.passwordLifeTimeExceptedUsers.key]?.disable();
		} else {
			this.formGroup.controls[this.passwordLifeTimeExceptedUsers.key]?.enable();
		}
	}

	setupCurrentOption(currentOption: { id: number; key: string; value: string }, input: InputBase<{}>): InputBase<{}> {
		return {
			...input,
			config: {
				...input.config,
				currentOption,
			},
		};
	}

	translateField(item: any, key: string): string {
		return this.translateFieldService.translateField(item, key);
	}

	setupFormInputsOptions(websiteSettings: WebsiteSettings): void {
		const {
			jobseeker_country_of_residence,
			job_post_country_of_residence,
			jobseeker_nationality,
			job_post_nationality,
			jobseeker_sector,
			job_post_minimum_education,
			job_post_sector,
			job_post_job_type,
			job_seeker_preferred_currency,
		} = websiteSettings.default_values || {};
		const {
			session_excluded_users,
			password_life_time_excluded_users,
			phone_default_country,
			default_currency_obj,
		} = websiteSettings || {};
		if (session_excluded_users) {
			session_excluded_users.map(user => {
				this.sessionsLimitationExceptedUsers = this.setupCurrentOption(
					{
						id: -1,
						key: user?.user?._id,
						value: user?.user?.email,
					},
					this.sessionsLimitationExceptedUsers,
				) as any;
			});
		}
		if (password_life_time_excluded_users) {
			password_life_time_excluded_users.map(user => {
				this.passwordLifeTimeExceptedUsers = this.setupCurrentOption(
					{
						id: -1,
						key: user?.user?._id,
						value: user?.user?.email,
					},
					this.passwordLifeTimeExceptedUsers,
				) as any;
			});
		}
		if (jobseeker_country_of_residence) {
			this.jobSeekerCountryOfResidence = this.setupCurrentOption(
				{
					id: -1,
					key: jobseeker_country_of_residence._id,
					value: this.translateField(jobseeker_country_of_residence, 'job_seeker'),
				},
				this.jobSeekerCountryOfResidence,
			) as any;
		}
		if (phone_default_country) {
			this.phoneDefaultCountry = this.setupCurrentOption(
				{
					id: -1,
					key: phone_default_country?._id,
					value: this.translateField(phone_default_country, 'job_seeker'),
				},
				this.phoneDefaultCountry,
			) as any;
		}
		if (default_currency_obj?._id) {
			this.defaultCurrency = this.setupCurrentOption(
				{
					id: -1,
					key: default_currency_obj._id,
					value: default_currency_obj.name,
				},
				this.defaultCurrency,
			) as Dropdown<string>;
		}

		if (job_seeker_preferred_currency?._id) {
			this.jobSeekerPreferredCurrency = this.setupCurrentOption(
				{
					id: -1,
					key: job_seeker_preferred_currency._id,
					value: job_seeker_preferred_currency.name,
				},
				this.jobSeekerPreferredCurrency,
			) as Dropdown<string>;
		}

		if (job_post_country_of_residence) {
			this.jobPostCountryOfResidence = this.setupCurrentOption(
				{
					id: -1,
					key: job_post_country_of_residence._id,
					value: this.translateField(job_post_country_of_residence, 'job_post'),
				},
				this.jobPostCountryOfResidence,
			) as any;
		}
		if (jobseeker_nationality) {
			this.jobSeekerNationality = this.setupCurrentOption(
				{
					id: -1,
					key: jobseeker_nationality._id,
					value: this.translateField(jobseeker_nationality, 'job_seeker'),
				},
				this.jobSeekerNationality,
			) as any;
		}
		if (job_post_nationality) {
			this.jobPostNationality = this.setupCurrentOption(
				{
					id: -1,
					key: job_post_nationality._id,
					value: this.translateField(job_post_nationality, 'job_post'),
				},
				this.jobPostNationality,
			) as any;
		}
		if (jobseeker_sector) {
			this.jobSeekerSector = this.setupCurrentOption(
				{
					id: -1,
					key: jobseeker_sector._id,
					value: this.translateField(jobseeker_sector, 'job_seeker'),
				},
				this.jobSeekerSector,
			) as any;
		}
		if (job_post_sector) {
			this.jobPostSector = this.setupCurrentOption(
				{
					id: -1,
					key: job_post_sector._id,
					value: this.translateField(job_post_sector, 'job_post'),
				},
				this.jobPostSector,
			) as any;
		}
		if (job_post_minimum_education) {
			this.jobPostMinimumEducation = this.setupCurrentOption(
				{
					id: -1,
					key: job_post_minimum_education._id,
					value: this.translateField(job_post_minimum_education, 'job_post'),
				},
				this.jobPostMinimumEducation,
			) as Dropdown<string>;
		}
		if (job_post_job_type) {
			this.jobPostJobType = this.setupCurrentOption(
				{
					id: -1,
					key: job_post_job_type._id,
					value: this.translateField(job_post_job_type, 'job_post'),
				},
				this.jobPostJobType,
			) as Dropdown<string>;
		}
	}

	assignCurrencyExchangeSettings(currencyExchangeService: ActiveService): void {
		if (currencyExchangeService) {
			this.formGroup.patchValue({
				[this.currencyExchangeServiceUrl.key]: currencyExchangeService.required_fields.api_link,
				[this.currencyExchangeServiceKey.key]: currencyExchangeService.required_fields.api_key,
			});
		}
	}

	updateSocialMediaFormValue($socialMediaFormGroupValue: { socialMediaFormValue: SocialMediaSettings }): void {
		this.socialMediaFormGroupValue = $socialMediaFormGroupValue.socialMediaFormValue;
	}
	updateMeetingInterviewForm($event: { key: string; values: OnlineMeetingOption; valid: boolean }): void {
		if ($event.values) {
			this.meetingSetting[$event.key] = $event?.values;
		} else if ($event.values === null && this.meetingSetting[$event.key]) {
			delete this.meetingSetting[$event.key];
		}
		this.isMeetingFormValid = $event.valid;
	}

	evaluationFormScoreUpdated(event: { event: { control: FormControl; input: TextBox }; input: DynamicInput }): void {
		this.evaluationFormScoreNumber = event?.event?.control?.value;

		this.showEnableLineScoreEvaluationForm = this.evaluationFormScoreNumber !== DEFAULT_EVALUATION_FORM_SCORE + '';
	}

	multiFactorAuthenticationEmailUpdated(): void {
		this.formGroup.controls?.[this.multiFactorAuthentication?.key]?.patchValue(false);
		if (this.formGroup?.value.enable_multi_factor_authentication_through_email) {
			const options = this.setMultiFactorAuthenticationExcludedUsers();
			this.ref.detectChanges();
			this.formGroup.patchValue({ multi_factor_authentication_excluded_users: options });
		}
	}

	multiFactorAuthenticationUpdated(): void {
		this.formGroup.controls?.[this.multiFactorAuthenticationEmail?.key]?.patchValue(false);
	}

	setMultiFactorAuthenticationExcludedUsers(): string[] {
		return this.websiteSettings?.multi_factor_authentication_excluded_users?.map((user: { user: User }) => {
			if (!this.multiFactorAuthenticationExcludedUsers.options?.some(option => option.key === user.user._id)) {
				this.multiFactorAuthenticationExcludedUsers.options?.push({
					id: -1,
					key: user?.user?._id,
					value: user?.user?.email,
				});
			}
			return user?.user?._id;
		});
	}

	enableMultiEmployer($event: any): void {
		$event.stopPropagation();
		const { multi_employer_enabled } = this.formGroup.getRawValue();
		if (this.websiteSettings.multi_employer_enabled) {
			this.toastService.show(
				this.translateService.instant('technical_settings.you_cant_disable_multi_employer'),
				{
					classname: 'bg-warning text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
		} else {
			if (!multi_employer_enabled) {
				this.openMultiEmployerModal();
			} else {
				this.formGroup.get('multi_employer_enabled')?.patchValue(false);
			}
		}
	}

	openMultiEmployerModal(): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.header = this.translateService.instant(
			'technical_settings.enable_multi_employer_confirmation',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'technical_settings.enable_multi_employer_confirmation_msg',
		);
		modalReference.result
			.then(result => {
				if (result) {
					this.formGroup.get('stage_templates_enabled')?.patchValue(false);
					this.formGroup.get('multi_employer_enabled')?.patchValue(true);
				}
				if (this.stageTemplatesEnabled) {
					this.stageTemplatesEnabled = {
						...this.stageTemplatesEnabled,
						config: {
							...this.stageTemplatesEnabled.config,
							isDisabled: result === true,
						},
					};
				}
			})
			.catch(() => {});
	}

	hiringManagerSuggestedJobUpdated(): void {
		const hiringManagerSuggestedJobValue = this.formGroup.getRawValue()?.[this.hiringManagerSuggestedJob.key];
		const hideJobRequestActionControl = this.formGroup.controls?.[this.hideJobRequestAction.key];
		hiringManagerSuggestedJobValue ? hideJobRequestActionControl.enable() : hideJobRequestActionControl.disable();
		hideJobRequestActionControl.patchValue(false);
	}

	enableReminderWorkingDaysManagementUpdated(): void {
		const isEnabled = this.formGroup.get('enable_reminder_working_days_management')?.value;
		if (!isEnabled) {
			this.selectSpecificDaysToSkipReminders.answer = undefined;
			this.updateSelectSpecificDatesConfig({
				selectedDates: {},
			});
		}
	}

	private updateSelectSpecificDatesConfig(configUpdate: DynamicInputConfigs) {
		this.selectSpecificDatesToSkipReminders = {
			...this.selectSpecificDatesToSkipReminders,
			config: {
				...this.selectSpecificDatesToSkipReminders.config,
				...configUpdate,
			},
		};
	}

	selectSpecificDatesToSkipRemindersChanged({ date }: { date: NgbDate }) {
		const dateString = getDateString(date);
		const selectedDates = { ...this.selectSpecificDatesToSkipReminders.config?.selectedDates };
		if (selectedDates[dateString]) {
			delete selectedDates[dateString];
		} else {
			selectedDates[dateString] = { ...date } as SelectedDate;
		}
		this.updateSelectSpecificDatesConfig({ selectedDates });
	}

	changeEnableLineScoreValue(): void {
		const formControl = this.formGroup.controls?.[this.enableFivePointsEvaluationQuestionFields.key];
		formControl.patchValue(!!!formControl.value);
	}
	loadMinimumEducation({ type, term }: { type: string; term?: string }): Observable<List> {
		return this.listService.getList(apiPaths.admin.dropdownValues.educationLevels, { name: term }, type);
	}

	loadJobTypes({ type, term }: { type: string; term?: string }): Observable<List> {
		return this.listService.getList(apiPaths.admin.dropdownValues.jobTypes, { name: term }, type);
	}
	jobseekerViewUpdated({ value }: { value: boolean }): void {
		if (!value) {
			this.formGroup.get('internal_candidates_as_admin_users')?.patchValue(false);
		}
	}
	setShlSettingsFormValues({ formValue, shlSettings }: { formValue: any; shlSettings?: ActiveService }): void {
		formValue.shl_enabled = !!shlSettings?.enabled;
		formValue.shl_api_link = shlSettings?.required_fields?.api_link;
		formValue.shl_code = shlSettings?.required_fields?.code;
		formValue.shl_password = shlSettings?.required_fields?.password;
		formValue.shl_pushback_base_url = shlSettings?.required_fields?.pushback_base_url;
	}

	weightedFormUpdated({ value }: { value: boolean }): void {
		if (!value) {
			this.formGroup.get('enable_all_applicants_score_view')?.patchValue(false);
		}
	}

	documentsUnderOfferEnabledChanged({ value }: { value?: boolean }): void {
		this.formGroup.controls[this.selectedDocumentsUnderOffer.key][value ? 'enable' : 'disable']();
	}

	generateUserTypesOptions(): { _id: string; option: string; label: string }[] {
		return Object.values(USER_TYPES)
			.filter(type => type !== USER_TYPES.OFFICER)
			.map(type => {
				return {
					_id: type,
					option: type,
					label: `others.user_type.${type}`,
				};
			});
	}

	getDocumentsUnderOfferOptions(): Option[] {
		return Object.values(OFFER_DOCUMENT_TYPES).map(value => {
			return {
				_id: value,
				option: value,
				label: `technical_settings.selected_documents.${value}`,
			};
		});
	}

	loadChecklistItems({ term = '' }: { term?: string }): void {
		this.stagesBuilderService.getDocumentChecklistItems({ term }).subscribe(data => {
			this.selectedChecklistItemsUnderOffer = {
				...this.selectedChecklistItemsUnderOffer,
				options: data.docs?.map(({ _id, name }) => {
					return {
						_id,
						option: name,
					};
				}),
			};
		});
	}

	loadEvaluationFormStages(): void {
		this.stagesBuilderService.getStagesByAction({ stageAction: STAGE_ACTIONS.INTERVIEW }).subscribe(data => {
			this.selectedEvaluationFormStagesUnderOffer = {
				...this.selectedEvaluationFormStagesUnderOffer,
				options: this.stagesBuilderService.mapStagesToOptions({ stages: data }),
			};
		});
	}

	selectedDocumentsUnderOfferChanged({ value }: { value?: string[] }): void {
		this.isOnboardingDocumentsSelected = !!value?.includes(OFFER_DOCUMENT_TYPES.ONBOARDING_DOCUMENTS);
		this.isEvaluationFormSelected = !!value?.includes(OFFER_DOCUMENT_TYPES.EVALUATION_FORM);
	}

	assignSelectedChecklistItemsOptions({
		selected_checklist_items_under_offer,
	}: {
		selected_checklist_items_under_offer: string[];
	}): void {
		this.stagesBuilderService
			.getDocumentChecklistItems({ ids: selected_checklist_items_under_offer })
			.subscribe(data => {
				this.selectedChecklistItemsUnderOffer = {
					...this.selectedChecklistItemsUnderOffer,
					config: {
						...this.selectedChecklistItemsUnderOffer.config,
						currentOption: data.docs?.map(({ _id, name }) => {
							return {
								id: -1,
								key: _id,
								value: name,
							};
						}),
					},
					answer: selected_checklist_items_under_offer,
				};
			});
	}
}
