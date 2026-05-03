import { JobTemplateService } from '../../../../job-templates/services/job-template.service';
import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
} from '@angular/core';
import { Level, OrgStructure, OrgStructureDocs, Unit } from '@shared/models/org-structure';
import { Admin, AdminsList } from '@shared/models/admin.model';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { InputBase, Option } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { Option as DynamicOption } from '@shared/models/dynamic-input.model';
import {
	FieldsTranslations,
	FinalApprovers,
	HiringManager,
	JobPostField,
	UnitApprover,
} from '@shared/models/job-post.model';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { List } from '@shared/models/dropdown-values.model';
import { LanguagesList } from '@shared/models/languages.model';
import { CitiesList } from '@shared/models/countries-and-cities.model';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CountriesAndCitiesService } from '../../../../dropdown-values/countries-and-cities/countries-and-cities.service';
import { ListService } from '../../../../dropdown-values/list/list.service';
import { User } from '@shared/models/user.model';
import { SalaryRange, SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { apiPaths } from '@shared/api-paths';
import { isScrolledNearEndBy } from '@shared/utilities/dropdown-scroll';
import { JobPostSubmitService } from '../job-post-submit.service';
import { JobPostFieldService } from '../job-post-field/job-post-field.service';
import { JobQuestionsService } from '../../../../job-questions-builder/service/job-questions.service';
import { fromNgbDateToDate, generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { JobTemplate, JobTemplates, LanguageWithLevel } from '@shared/models/job-template.model';
import { Approver } from '@shared/models/approver.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { JobQuestions, JobQuestionsGroup } from '@shared/models/job-questions.model';
import { Stage } from '@shared/models/stages.model';
import { SkillsList } from '@shared/models/skills.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ApplicationDetailService } from 'src/app/modules/admin/talent-acquisition/application-page/application-detail.service';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { RegistrationFormService } from 'src/app/modules/job-seeker/registration-form/services/registration-form.service';
import { DynamicInput, SearchEvent } from '@shared/models/dynamic-input.model';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { combineLatest, Observable } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { City } from '@shared/models/countries-and-cities.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { populateDropDownItems } from '@shared/utilities/drop-down-items';
import { CurrenciesService } from '@shared/services/currencies/currencies.service';
import { RegistrationForm } from '@shared/models/registration-form.model';
import { LookupsService } from '@shared/services/lookups/lookups.service';
import { TranslateFieldService } from '@shared/services/translations/translate-field.service';
import { ADMIN_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { ALL_OPTIONS_ID, JOB_SUGGESTION_ACTION } from '@shared/constants/general';
import { MAX_INPUT_CHARACTERS_LIMIT } from '@shared/constants/inputs';
import {
	DROPDOWN_VALUES,
	DROPDOWN_VALUES_SECTION_TYPES,
	INPUT_BUILDER_TYPES,
	UNLIMITED_LIST_LIMIT,
} from '@shared/constants/inputs';
import { LANGUAGE } from '@shared/constants/website-settings';
import { JOB_VISABILITY, LOOKUPS } from '@shared/constants/jobs';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { isNotNullable, objectDeepCopy } from '@shared/utilities/object';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { InviewsService } from '@v2/inviews/services/inviews.service';
import { InviewsTargetedProfileGetModel, InviewsType, SelectedInviewsData } from '@shared/models/inviews.model';
import { ActivatedRoute } from '@angular/router';
import { SalaryRangeService } from 'src/app/modules/admin/offer-settings/salary-scale/salary-range/salary-range.service';
import { SalaryScaleUnit } from '@shared/models/salary-scale-units.model';
import { ExtraField } from '@shared/models/extra-field.model';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { JOB_POST_CONTRACT_TYPE } from '@shared/constants/jobs';
import { EditorConfig } from '@shared/models/editor.model';
import { HiringProgramService } from '@modules/v2/hiring-program/services/hiring-program.service';
import { HiringProgramModel } from '@shared/models/hiring-programs.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { OrgStructureApproversModalComponent } from '@modules/admin/org-structure/org-structure-units/org-structure-approvers-modal/org-structure-approvers-modal.component';
import { isEmptyValue } from '@shared/utilities/helpers';
import { AI_TECHNICAL_INTERVIEW, MISK_ASSESMENT } from '@shared/constants/inviews';
import { Params } from '@angular/router';
import { BusinessPartner } from '@shared/models/job-post.model';

@Component({
	selector: 'hyr-job-submit-form',
	templateUrl: './job-submit-form.component.html',
	styleUrls: ['./job-submit-form.component.scss'],
})
export class VacancySubmitFormComponent implements OnInit, OnChanges {
	@Input() isCopy = false;
	@Input() isFullDetails = false;
	@Input() jobPostId = '';
	@Input() jobPost!: JobPostGETModel;
	@Input() formInitialValue: any = null;
	@Input() orgStructureList: OrgStructure[] = [];
	@Input() adminList: AdminsList | null = null;
	@Input() salaryScaleLevels: SalaryScaleLevel[] = [];
	@Input() nominatedCandidatesCVsUploaded: boolean[] = [];
	@Input() nominatedCandidatesEmailsUnique!: boolean[];
	@Input() form: FormGroup = new FormGroup({});
	@Input() jobHiringManagers: HiringManager[] | undefined;
	@Input() jobBusinessPartners?: BusinessPartner[];
	@Input() jobApprovers: Approver[] | undefined;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() numberOfApplications!: number;
	@Input() fixedStages!: string[];
	@Input() jobExtraFields: ExtraField[] = [];
	@Input() selectedLanguage = '';
	@Input() isDisabled = false;
	@Input() canEditOnPublish = true;
	@Input() isPublish = false;
	@Input() suggestedJob = JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION;
	@Input() selectedInviewsData!: SelectedInviewsData;
	@Input() isLoading = false;
	@Input() visibilityFormStatus: { [key: string]: boolean } = {};
	@Input() jobPostTechnicalSettingsDisabledFields: { [key: string]: boolean } = {};
	@Input() languagesKnownData: LanguageWithLevel[] | undefined;
	@Input() approversLevels!: { [key: string]: UnitApprover[] | undefined };
	@Input() translations: FieldsTranslations = {};
	@Output() approversLevelsChange = new EventEmitter();
	@Output() isFullDetailsChanged: EventEmitter<boolean> = new EventEmitter();
	@Output() nominatedCandidateUpdated = new EventEmitter<any>();
	@Output() updateOrgStructureList: EventEmitter<OrgStructure[]> = new EventEmitter();
	@Output() isFormDisabled: EventEmitter<{ value: boolean }> = new EventEmitter();
	@Output() templateChanged: EventEmitter<any> = new EventEmitter();
	@Output() canEditOnPublishChanged: EventEmitter<any> = new EventEmitter();
	@Output() extraFieldUploadStarted: EventEmitter<void> = new EventEmitter();
	@Output() extraFieldUploadEnded: EventEmitter<void> = new EventEmitter();
	@Output() changeLanguage = new EventEmitter<any>();
	@Output() registrationFormIncludesMissingValues: EventEmitter<boolean> = new EventEmitter<boolean>();
	AI_TECHNICAL_INTERVIEW = AI_TECHNICAL_INTERVIEW;
	stageTemplateRetrigger = 0;
	hiringProgramsList: HiringProgramModel[] = [];
	isHiringProgramEnabled = false;
	isMultiLevelApproval = false;
	hiringProgramDropdown!: DynamicInput;
	stageTemplateId = '';
	keyReference = 0;
	registrationFormsData: RegistrationForm[] = [];
	recruitersList: AdminsList | null = null;
	hiringManagersList: AdminsList | null = null;
	businessPartnersList: AdminsList | null = null;
	jobRecruiters: Admin[] = [];
	today = new Date();
	dayOfTommorow = this.today.getDate() + 1;
	filterByOrg = false;
	hideSalaryScale = false;
	otherId = '';
	JOB_SUGGESTION_ACTION = JOB_SUGGESTION_ACTION;
	citizenResidencyStatusId = '';
	inviewsOptions: DynamicOption[] | undefined;
	canEditInviewsJobs = false;
	jobId = '';
	disabledSectionFromIntegrationAndTechnicalSettings: { [key: string]: boolean } = {
		nominated_candidates: false,
		languagesKnown: false,
		benefits_section: false,
		internalHiring: false,
	};
	editorConfig: EditorConfig = {
		excludedButtons: ['code'],
	};
	title: InputBase<string> = new TextBox({
		key: 'title',
		label: 'man_power_plan.job_title',
		placeholder: 'others.enter_v2',
		validation: { required: true, max: MAX_INPUT_CHARACTERS_LIMIT },
		config: {
			inputClasses: 'mb-3',
			labelSize: 'fs-15',
		},
	});
	jobCode: InputBase<string> = new TextBox({
		key: 'job_code',
		label: 'man_power_plan.job_code',
		validation: { required: true, max: MAX_INPUT_CHARACTERS_LIMIT },
		placeholder: 'others.enter_v2',
		config: {
			inputClasses: 'mb-3',
			labelSize: 'fs-15',
		},
	});
	jobTemplates: InputBase<string> = new Dropdown({
		key: 'job_template',
		label: 'man_power_plan.job_templates',
		placeholder: 'others.select',
		config: {
			inputClasses: 'mb-3',
			labelSize: 'fs-15',
			isSearchable: true,
		},
	});
	orgStructure: InputBase<string> = new Dropdown({
		key: 'orgStructure',
		label: 'man_power_plan.org_structure',
		placeholder: 'others.select',
		validation: { required: true },
		config: {
			inputClasses: 'mb-3',
			labelSize: 'fs-15',
			isSearchable: true,
		},
	});
	approvers: InputBase<string> = new Dropdown({
		key: 'approvers',
		label: '',
		placeholder: 'others.select',
		config: {
			inputClasses: 'mb-3',
			labelSize: 'fs-15',
		},
	});
	recruiters?: InputBase<string>;
	numberOfVacancies: InputBase<number> = new TextBox({
		key: 'numberOfVacancies',
		type: 'number',
		label: 'man_power_plan.number_of_vacancies',
		placeholder: 'others.enter_v2',
		validation: {
			required: true,
			min: 1,
		},
		config: {
			inputClasses: 'mb-3',
			labelSize: 'fs-15',
		},
	});
	paidApplyEnabledSchema: DynamicInput = {
		key: 'enabled',
		label: '',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	paidApplyAmountSchema: DynamicInput = {
		key: 'amount',
		label: 'man_power_plan.paid_apply_amount',
		placeholder: 'others.enter_v2',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
			isFloat: true,
		},
		config: {
			classes: 'mb-3',
			labelClasses: 'fs-15',
		},
	};
	paidApplyCurrencySchema: DynamicInput = {
		key: 'currency',
		label: 'man_power_plan.paid_apply_currency',
		placeholder: 'others.select',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		validations: {
			exists: true,
		},
		config: {
			classes: 'mb-3',
			labelClasses: 'fs-15',
			isSearchable: true,
		},
	};
	budgeted: InputBase<string | boolean> = new Radio({
		key: 'budgeted',
		value: false,
		label: 'man_power_plan.budgeted',
		config: {
			hideTopLabel: true,
			values: [
				{ value: true, label: '.yes' },
				{ value: false, label: '.no' },
			],
			classes: 'flex-grow-0',
		},
		validation: { required: true },
	});
	isJobRequestLimited: InputBase<string | boolean> = new Checkbox({
		key: 'isJobRequestLimited',
		label: 'man_power_plan.is_job_request_limited',
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	});

	isPublishDateVisible: InputBase<string | boolean> = new Checkbox({
		key: 'isPublishDateVisible',
		label: 'publish_date_visibility',
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	});
	jobRequestStartDate = new Datepicker({
		key: 'jobRequestStartDate',
		label: 'from',
		placeholder: '',
		validation: { min: generateDateObject(new Date()) },
		config: {
			isDisabled: !this.jobPostSubmitService.canEditJobRequestTimeFrame,
		},
	});
	jobRequestEndDate = new Datepicker({
		key: 'jobRequestEndDate',
		label: 'to',
		placeholder: '',
		value: generateDateObject(new Date().setDate(this.dayOfTommorow)),
		validation: {},
		config: {
			isDisabled: !this.jobPostSubmitService.canEditJobRequestTimeFrame,
			defaultEmpty: true,
		},
	});
	canShowExtraDetailsSection = false;
	orgStructureLevelSchemas: Dropdown<{}>[] = [];
	orgStructureVisibilityLevels: Checkbox[] = [];
	selectedOrgStructure: OrgStructure | null = null;
	orgStructureLevelApproverSchemas: Dropdown<{}>[] = [];
	orgStructureLevelHiringManagersSchemas: any[] = [];
	orgStructureLevelBusinessPartnersSchemas: any[] = [];
	// fields that will have visibility option on job seeker side

	visibilityOnJobSeekersFields = {
		isGenderVisible: this.createVisibilityCheckboxField({ fieldKey: 'isGenderVisible', defaultValue: false }),
		isMonthlySalaryVisible: this.createVisibilityCheckboxField({
			fieldKey: 'isMonthlySalaryVisible',
			defaultValue: false,
		}),
		isMaritalStatusVisible: this.createVisibilityCheckboxField({
			fieldKey: 'isMaritalStatusVisible',
			defaultValue: false,
		}),
		isJoiningDateVisible: this.createVisibilityCheckboxField({
			fieldKey: 'isJoiningDateVisible',
			defaultValue: false,
		}),
		isJobExpiryDateVisible: this.createVisibilityCheckboxField({ fieldKey: 'isJobExpiryDateVisible' }),
		isSectorVisible: this.createVisibilityCheckboxField({ fieldKey: 'isSectorVisible' }),
		isDrivingLicenseVisible: this.createVisibilityCheckboxField({ fieldKey: 'isDrivingLicenseVisible' }),
		isExperienceLevelVisible: this.createVisibilityCheckboxField({ fieldKey: 'isExperienceLevelVisible' }),
		isEducationRequirementVisible: this.createVisibilityCheckboxField({
			fieldKey: 'isEducationRequirementVisible',
		}),
		isJobTypeVisible: this.createVisibilityCheckboxField({ fieldKey: 'isJobTypeVisible' }),
	};

	extraDetailsFields: JobPostField[] = [
		{
			key: 'jobType',
			label: 'job_type',
			visibilityField: 'isJobTypeVisible',
			placeHolder: 'select',
			classes: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			options: [],
			dropDownSearch: (event: any, field: JobPostField) => {
				field.lastRequestedPage = 0;
				this.loadJobTypes(1, false, event.data.term);
			},
			dropdownChanged: (event: any) => {
				this.JobTypesChanged({ value: event.id });
			},
			dropdownScrolledToEnd: (field: JobPostField) => {
				if (field.lastRequestedPage === this.jobTypeInfo.jobTypeList.nextPage) {
					return;
				}
				if (this.jobTypeInfo.jobTypeList.nextPage) {
					field.lastRequestedPage = this.jobTypeInfo.jobTypeList.nextPage;
					this.loadJobTypes(this.jobTypeInfo.jobTypeList.nextPage, true, this.jobTypeInfo.term);
				}
			},
			validation: { required: true },
			lastRequestedPage: 0,
			lastScroll: 0,
		},
		{
			key: 'contractPeriod',
			label: 'contract_periods',
			placeHolder: 'select',
			classes: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			options: [],
			isHidden: true,
			dropDownSearch: (event: any, field: JobPostField) => {
				field.lastRequestedPage = 0;
				this.loadContractPeriods(1, false, event.data.term);
			},
			dropdownChanged: (event: any) => {
				this.loadContractPeriods(1, false, event.id);
			},
			dropdownScrolledToEnd: (field: JobPostField) => {
				if (field.lastRequestedPage === this.contractPeriodsInfo.contractPeriodList.nextPage) {
					return;
				}
				if (this.contractPeriodsInfo.contractPeriodList.nextPage) {
					field.lastRequestedPage = this.contractPeriodsInfo.contractPeriodList.nextPage;
					this.loadContractPeriods(
						this.contractPeriodsInfo.contractPeriodList.nextPage,
						true,
						this.contractPeriodsInfo.term,
					);
				}
			},
			validation: { required: false },
			lastRequestedPage: 0,
			lastScroll: 0,
			disabled: true,
		},
		{
			key: 'jobStartDate',
			label: 'job_start_date',
			classes: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			validation: {
				required: true,
				custom: {
					to: (control: AbstractControl) => {
						if (new Date(control.value) < new Date(this.form.get('jobExpiryDate')?.value)) {
							return {
								lessThanExpiryDate: true,
							};
						}
						return null;
					},
				},
			},
		},
		{
			key: 'jobExpiryDate',
			label: 'job_expiry_date',
			classes: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			visibilityField: 'isJobExpiryDateVisible',
			value: generateDateObject(new Date().setDate(this.dayOfTommorow)),
			validation: {
				required: true,
				min: generateDateObject(new Date().setDate(this.dayOfTommorow)),
			},
			configs: { defaultEmpty: true },
		},
		{
			key: 'countryOfTheJob',
			label: 'country_of_the_job',
			placeHolder: 'select',
			classes: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			options: [],
			dropDownSearch: (event: any, field: JobPostField) => {
				field.lastRequestedPage = 0;
				this.loadCountries(1, false, 'countryOfTheJob', event.data.term);
			},
			dropdownChanged: (event: any) => {
				// here we need to load cities for selected country
				this.selectedCountry = event.id;
				this.selectedInviewsData.country =
					this.countryOfTheJobJInfo?.countryOfTheJobList?.docs?.find(country => {
						return country._id === event.id;
					})?.inviews_id || '';
				this.form.controls.cityOfTheJob?.patchValue(null);
				this.loadCountryCities(1, false);
			},
			dropdownScrolledToEnd: (field: JobPostField) => {
				if (field.lastRequestedPage === this.countryOfTheJobJInfo.countryOfTheJobList.nextPage) {
					return;
				}
				if (this.countryOfTheJobJInfo.countryOfTheJobList.hasNextPage) {
					field.lastRequestedPage = this.countryOfTheJobJInfo.countryOfTheJobList.nextPage;
					this.loadCountries(
						this.countryOfTheJobJInfo.countryOfTheJobList.nextPage,
						true,
						'countryOfTheJob',
						this.countryOfTheJobJInfo.term,
					);
				}
			},
			validation: { required: true },
			lastRequestedPage: 0,
			lastScroll: 0,
		},
		{
			key: 'cityOfTheJob',
			label: 'city_of_the_job',
			placeHolder: 'select',
			classes: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			dropDownSearch: (event: any, field: JobPostField) => {
				field.lastRequestedPage = 0;
				this.loadCountryCities(1, false, event.data.term);
			},
			dropdownChanged: (event: any) => {
				this.selectedInviewsData.city =
					event.id?.[0] === ALL_OPTIONS_ID
						? event.id?.[0]
						: this.cityOfTheJobInfo?.cityOfTheJobList?.docs?.find(city => {
								return city._id === event.id?.[0];
						  })?.inviews_id || '';
			},
			dropdownScrolledToEnd: (field: JobPostField) => {
				if (field.lastRequestedPage === this.cityOfTheJobInfo.cityOfTheJobList.nextPage) {
					return;
				}
				if (this.cityOfTheJobInfo.cityOfTheJobList.hasNextPage) {
					field.lastRequestedPage = this.cityOfTheJobInfo.cityOfTheJobList.nextPage;
					this.loadCountryCities(
						this.cityOfTheJobInfo.cityOfTheJobList.nextPage,
						true,
						this.cityOfTheJobInfo.term,
					);
				}
			},
			// its important to define options here so the field take it when you edit on it
			options: [],
			validation: { required: true },
			lastRequestedPage: 0,
			lastScroll: 0,
			configs: {
				multiple: true,
			},
		},
		{
			key: 'sector',
			label: 'sector',
			placeHolder: 'select',
			classes: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			visibilityField: 'isSectorVisible',
			options: [],
			dropDownSearch: (event: any, field: JobPostField) => {
				field.lastRequestedPage = 0;
				this.loadSectors(1, false, event.data.term);
			},
			dropdownChanged: (event: any) => {
				this.selectedInviewsData.sector =
					this.sectorsInfo?.sectorList?.docs?.find(sector => {
						return sector._id === event.id;
					})?.inviews_id || '';
			},
			dropdownScrolledToEnd: (field: JobPostField) => {
				if (field.lastRequestedPage === this.sectorsInfo.sectorList.nextPage) {
					return;
				}
				if (this.sectorsInfo.sectorList.hasNextPage) {
					field.lastRequestedPage = this.sectorsInfo.sectorList.nextPage;
					this.loadSectors(this.sectorsInfo.sectorList.nextPage, true, this.sectorsInfo.term);
				}
			},
			lastRequestedPage: 0,
			lastScroll: 0,
			configs: {
				isDisabled: false,
			},
		},
		{
			key: 'functionalArea',
			label: 'functional_area',
			placeHolder: 'select',
			classes: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			dropDownSearch: (event: any, field: JobPostField) => {
				field.lastRequestedPage = 0;
				this.loadFunctionalArea(1, false, event.data.term);
			},
			dropdownScrolledToEnd: (field: JobPostField) => {
				if (field.lastRequestedPage === this.functionalAreaInfo.functionalAreaList.nextPage) {
					return;
				}
				if (this.functionalAreaInfo.functionalAreaList.hasNextPage) {
					field.lastRequestedPage = this.functionalAreaInfo.functionalAreaList.nextPage;
					this.loadFunctionalArea(
						this.functionalAreaInfo.functionalAreaList.nextPage,
						true,
						this.functionalAreaInfo.term,
					);
				}
			},
			options: [],
			lastRequestedPage: 0,
			lastScroll: 0,
		},
		{
			key: 'minimumEducation',
			label: 'minimum_education',
			visibilityField: 'isEducationRequirementVisible',
			placeHolder: 'select',
			classes: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			options: [],
			dropDownSearch: (event: any, field: JobPostField) => {
				field.lastRequestedPage = 0;
				this.loadMinimumEducation(1, false, event.data.term);
			},
			dropdownScrolledToEnd: (field: JobPostField) => {
				if (field.lastRequestedPage === this.minEducationInfo.minEducationList.nextPage) {
					return;
				}
				if (this.minEducationInfo.minEducationList.nextPage) {
					field.lastRequestedPage = this.minEducationInfo.minEducationList.nextPage;
					this.loadMinimumEducation(
						this.minEducationInfo.minEducationList.nextPage,
						true,
						this.minEducationInfo.term,
					);
				}
			},
			validation: { required: true },
			lastRequestedPage: 0,
			lastScroll: 0,
		},
		{
			key: 'yearsOfExperience',
			groupLabel: 'years_of_experience',
			groupClasses: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			children: [
				{
					classes: 'col-md-6',
					key: 'yearsOfExperienceFrom',
					placeHolder: 'from',
					validation: { min: 0 },
				},
				{
					classes: 'col-md-6 mt-2 mt-md-0',
					key: 'yearsOfExperienceTo',
					placeHolder: 'to',
					validation: { min: 0 },
				},
			],
		},
		{
			classes: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			key: 'experienceLevel',
			label: 'experience_level',
			visibilityField: 'isExperienceLevelVisible',
			placeHolder: 'select',
			options: [],
			dropDownSearch: (event: any, field: JobPostField) => {
				field.lastRequestedPage = 0;
				this.loadExperienceLevels(1, false, event.data.term);
			},
			dropdownScrolledToEnd: (field: JobPostField) => {
				if (field.lastRequestedPage === this.experienceLevelInfo.experienceLevelList.nextPage) {
					return;
				}
				if (this.experienceLevelInfo.experienceLevelList.nextPage) {
					field.lastRequestedPage = this.experienceLevelInfo.experienceLevelList.nextPage;
					this.loadExperienceLevels(
						this.experienceLevelInfo.experienceLevelList.nextPage,
						true,
						this.experienceLevelInfo.term,
					);
				}
			},
			lastRequestedPage: 0,
			lastScroll: 0,
		},
		{
			key: 'monthly_salary_range',
			groupLabel: 'monthly_salary_range',
			groupClasses: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			visibilityField: 'isMonthlySalaryVisible',
			children: [
				{
					classes: 'col-md-6',
					key: 'expectedMonthlySalaryFrom',
					placeHolder: 'from',
					validation: { min: 1, max: 9999999999 },
				},
				{
					classes: 'col-md-6 mt-2 mt-md-0',
					key: 'expectedMonthlySalaryTo',
					placeHolder: 'to',
					validation: { min: 1, max: 9999999999 },
				},
			],
		},
		{
			key: 'salaryCurrency',
			label: 'salary_currency',
			placeHolder: 'select',
			options: [],
			dropDownSearch: (event: any) => {
				this.loadCurrencies({ term: event.data.term });
			},
			classes: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
		},
		{
			key: 'joining_date',
			groupLabel: 'joining_date',
			groupClasses: 'col-md-6 mb-3',
			visibilityField: 'isJoiningDateVisible',
			children: [
				{
					classes: 'col-md-6 col-xl-4 col-xxl-3',
					key: 'joiningDate',
					placeHolder: 'joining_date',
					validation: {
						min: generateDateObject(new Date()),
					},
				},
				{ classes: 'col-md-5 col-xxl-3 mt-2', key: 'immediately' },
			],
			disabled: false,
		},
		{
			classes: 'col-md-6 mb-3',
			key: 'skills',
			label: 'skills',
			placeHolder: 'select',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any, field: JobPostField) => {
				field.lastRequestedPage = 0;
				this.loadSkills(1, false, event.data.term);
			},
			dropdownScrolledToEnd: (field: JobPostField) => {
				if (field.lastRequestedPage === this.skillsInfo.skillsList.nextPage) {
					return;
				}
				if (this.skillsInfo.skillsList.nextPage) {
					field.lastRequestedPage = this.skillsInfo.skillsList.nextPage;
					this.loadSkills(this.skillsInfo.skillsList.nextPage, true, this.skillsInfo.term);
				}
			},
			configs: {
				multiple: true,
			},
			lastRequestedPage: 0,
			lastScroll: 0,
		},

		{
			classes: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			key: 'visaStatus',
			label: 'visa_status',
			placeHolder: 'select',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any, field: JobPostField) => {
				field.lastRequestedPage = 0;
				this.loadVisaStatus(1, false, event.data.term);
			},
			dropdownScrolledToEnd: (field: JobPostField) => {
				if (field.lastRequestedPage === this.visaInfo.visaList.nextPage) {
					return;
				}
				if (this.visaInfo.visaList.hasNextPage) {
					field.lastRequestedPage = this.visaInfo.visaList.nextPage;
					this.loadVisaStatus(this.visaInfo.visaList.nextPage, true, this.visaInfo.term);
				}
			},
			lastRequestedPage: 0,
			lastScroll: 0,
		},
		{
			classes: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			key: 'nationalities',
			label: 'nationalities',
			placeHolder: 'select',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any, field: JobPostField) => {
				field.lastRequestedPage = 0;
				this.loadCountries(1, false, 'nationalities', event.data.term);
			},
			dropdownScrolledToEnd: (field: JobPostField) => {
				if (field.lastRequestedPage === this.nationalitiesInfo.nationalitiesList.nextPage) {
					return;
				}
				if (this.nationalitiesInfo.nationalitiesList.hasNextPage) {
					field.lastRequestedPage = this.nationalitiesInfo.nationalitiesList.nextPage;
					this.loadCountries(
						this.nationalitiesInfo.nationalitiesList.nextPage,
						true,
						'nationalities',
						this.nationalitiesInfo.term,
					);
				}
			},
			configs: {
				multiple: true,
				isSearchable: true,
			},
			lastRequestedPage: 0,
			lastScroll: 0,
		},
		{
			classes: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			key: 'country',
			label: 'country_of_residence',
			placeHolder: 'select',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any, field: JobPostField) => {
				field.lastRequestedPage = 0;
				this.loadCountries(1, false, 'country', event.data.term);
			},
			dropdownScrolledToEnd: (field: JobPostField) => {
				if (field.lastRequestedPage === this.countryInfo.countryList.nextPage) {
					return;
				}
				if (this.countryInfo.countryList.hasNextPage) {
					field.lastRequestedPage = this.countryInfo.countryList.nextPage;
					this.loadCountries(this.countryInfo.countryList.nextPage, true, 'country', this.countryInfo.term);
				}
			},
			lastRequestedPage: 0,
			lastScroll: 0,
		},
		{
			classes: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			key: 'gender',
			label: 'gender',
			placeHolder: 'select',
			// its important to define options here so the field take it when you edit on it
			options: [],
			visibilityField: 'isGenderVisible',
			dropDownSearch: (event: any, field: JobPostField) => {
				field.lastRequestedPage = 0;
				this.loadGender(1, false, event.data.term);
			},
			dropdownScrolledToEnd: (field: JobPostField) => {
				if (field.lastRequestedPage === this.genderInfo.genderList.nextPage) {
					return;
				}
				if (this.genderInfo.genderList.hasNextPage) {
					field.lastRequestedPage = this.genderInfo.genderList.nextPage;
					this.loadGender(this.genderInfo.genderList.nextPage, true, this.genderInfo.term);
				}
			},
			lastRequestedPage: 0,
			lastScroll: 0,
		},
		{
			classes: 'col-md-6  col-xl-4 col-xxl-3 mb-3',
			key: 'maritalStatus',
			label: 'marital_status',
			placeHolder: 'select',
			// its important to define options here so the field take it when you edit on it
			options: [],
			visibilityField: 'isMaritalStatusVisible',
			dropDownSearch: (event: any, field: JobPostField) => {
				field.lastRequestedPage = 0;
				this.loadMartialStatuses(1, false, event.data.term);
			},
			dropdownScrolledToEnd: (field: JobPostField) => {
				if (field.lastRequestedPage === this.maritalStatusInfo.maritalStatusList.nextPage) {
					return;
				}
				if (this.maritalStatusInfo.maritalStatusList.hasNextPage) {
					field.lastRequestedPage = this.maritalStatusInfo.maritalStatusList.nextPage;
					this.loadMartialStatuses(
						this.maritalStatusInfo.maritalStatusList.nextPage,
						true,
						this.maritalStatusInfo.term,
					);
				}
			},
			lastRequestedPage: 0,
			lastScroll: 0,
		},
		{
			classes: 'col-12 mb-3 px-2',
			key: 'drivingLicense',
			label: 'driving_license',
			visibilityField: 'isDrivingLicenseVisible',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			classes: 'col-12 mb-3',
			key: 'publishingDate',
			label: 'publish_date_visibility',
			value: false,
			configs: {
				hideTopLabel: true,
				isSwitch: true,
				switchSize: 'sm',
				tooltipMessage: 'man_power_plan.is_visible_on_job_seeker_side_v1',
			},
		},
		{
			key: 'jobQuestionsGroups',
			label: 'job_question_groups',
			placeHolder: 'select',
			classes: 'col-md-6 mb-3',
			options: [],
			dropDownSearch: ($event: any) => {
				this.loadJobQuestionGroups($event.data.term);
			},
			lastRequestedPage: 0,
			lastScroll: 0,
			configs: {
				multiple: true,
			},
		},
	];
	internalHiringFields: JobPostField[] = [
		{
			key: 'internalHiring',
			label: '',
			values: [
				{
					value: 'yes',
					label: 'yes',
				},
				{
					value: 'no',
					label: 'no',
				},
				{
					value: 'both',
					label: 'both',
				},
			],
			validation: { required: true },
		},
	];
	// visibleToJobseeker radio button
	visibleToJobseekerField: JobPostField = {
		key: 'visibleToJobseeker',
		label: '',
		values: [
			{
				value: true,
				label: 'yes',
			},
			{
				value: false,
				label: 'no',
			},
		],
		validation: { required: true },
	};
	selectedCountry = '';
	benefitsCheckBoxes: Checkbox[] = [];
	benefitsList: List | undefined = undefined;
	selectionCriteria: JobPostField[] = [
		{
			dependentFormKey: 'countryOfTheJob',
			key: 'criteriaApplicantLocation',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			dependentFormKey: 'cityOfTheJob',
			key: 'criteriaApplicantCity',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			dependentFormKey: 'yearsOfExperience',
			key: 'criteriaYearOfExperience',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			dependentFormKey: 'nationalities',
			key: 'criteriaApplicantNationality',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			dependentFormKey: 'experienceLevel',
			key: 'criteriaExperienceLevel',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			dependentFormKey: 'gender',
			key: 'criteriaGender',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			dependentFormKey: 'languagesKnown',
			key: 'criteriaLanguage',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			dependentFormKey: 'jobseeker_registration_form',
			key: 'criteriaJobseekerRegistrationForm',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			dependentFormKey: 'age_group',
			key: 'criteriaAgeGroup',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			dependentFormKey: 'minimumEducation',
			key: 'criteriaEducationLevel',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			dependentFormKey: 'sector',
			key: 'criteriaSector',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			dependentFormKey: 'functionalArea',
			key: 'criteriaFunctionArea',
			configs: {
				hideTopLabel: true,
			},
		},
	];
	dropdownValuesLoaded = false;
	salaryScaleLevelsSchemas: DynamicInput[] = [];
	sectorsInfo!: { sectorList: List; term: string };
	functionalAreaInfo!: { functionalAreaList: List; term: string };
	minEducationInfo!: { minEducationList: List; term: string };
	experienceLevelInfo!: { experienceLevelList: List; term: string };
	skillsInfo!: { skillsList: SkillsList; term: string };
	languagesInfo!: { languageList: LanguagesList; term: string };
	visaInfo!: { visaList: List; term: string };
	genderInfo!: { genderList: List; term: string };
	maritalStatusInfo!: { maritalStatusList: List; term: string };
	jobTypeInfo!: { jobTypeList: List; term: string };
	countryOfTheJobJInfo!: { countryOfTheJobList: List; term: string };
	cityOfTheJobInfo!: { cityOfTheJobList: CitiesList; term: string };
	nationalitiesInfo!: { nationalitiesList: List; term: string };
	countryInfo!: { countryList: List; term: string };
	jobTemplatesList: any;
	jobQuestionsInfo!: { jobQuestionsList: JobQuestions; term: string };
	jobExpiryDateSchema: InputBase | undefined;
	jobJoiningDateSchema: InputBase | undefined;
	jobRequestEndDateSchema: InputBase | undefined;
	hiringManagersOptions: any[] = [];
	businessPartnersOptions: Option[] = [];
	orgStructureLevelsObj: any = {};
	stageList: Stage[] = [];
	registrationForms: RegistrationForm[] = [];
	contractTypesInfo!: { contractTypeList: List; term: string };
	contractPeriodsInfo!: { contractPeriodList: List; term: string };
	isRecruiterDropdownRequired = false;
	registrationFormsDropdown = new Dropdown({
		key: 'jobseeker_registration_form',
		label: 'man_power_plan.targeted_jobseeker_registration_forms',
		placeholder: 'others.select',
		options: [],
		config: {
			isSearchable: true,
			multiple: true,
		},
	});

	certificates: DynamicInput = {
		key: 'certificates',
		placeholder: '',
		label: 'settings.dropdown_values.certificates',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.CERTIFICATES,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
		validations: {
			exists: false,
		},
		config: {
			multiple: true,
		},
		options: [],
	};
	ageGroup: DynamicInput = {
		key: 'age_group',
		placeholder: '',
		label: 'man_power_plan.age_group',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.AGE_GROUPS,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
		validations: {
			exists: false,
		},
		options: [],
	};

	similarJobTitles = new Dropdown({
		key: 'similar_job_titles',
		label: 'settings.sorting_criteria.similar_job_titles',
		placeholder: 'others.select',
		options: [],
		config: {
			canClearAll: false,
			isSearchable: true,
			multiple: true,
			addTag: true,
		},
	});
	similarMajors = new Dropdown({
		key: 'similar_majors',
		label: 'settings.sorting_criteria.similar_majors',
		placeholder: 'others.select',
		options: [],
		config: {
			canClearAll: false,
			isSearchable: true,
			multiple: true,
			addTag: true,
		},
	});
	targetedOrgStructures: DynamicInput = {
		key: 'targetedOrgStructures',
		label: '',
		placeholder: 'man_power_plan.select_organization',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		config: {
			hideTopLabel: true,
			multiple: true,
		},
	};
	convertToBePublicDate: DynamicInput = {
		key: 'convertToBePublicDate',
		label: '',
		placeholder: 'man_power_plan.convert_to_be_public_date',
		type: INPUT_BUILDER_TYPES.DATE,
		config: { hideTopLabel: true },
	};

	dropDownValues = {
		[DROPDOWN_VALUES.JOBTYPE]: () => {
			this.loadJobTypes(1, false);
		},
		[DROPDOWN_VALUES.COTRACT_PERIOD]: () => {
			this.loadContractPeriods(1, false);
		},
		[DROPDOWN_VALUES.SECTOR]: () => {
			this.loadSectors(1, true);
		},
		[DROPDOWN_VALUES.FUNCTIONAL_AREA]: () => {
			this.loadFunctionalArea(1, false);
		},
		[DROPDOWN_VALUES.MINIMUM_EDUCATION]: () => {
			this.loadMinimumEducation(1, false);
		},
		[DROPDOWN_VALUES.EXPERIENCE_LEVEL]: () => {
			this.loadExperienceLevels(1, false);
		},
		[DROPDOWN_VALUES.SKILLS]: () => {
			this.loadSkills(1, false);
		},
		[DROPDOWN_VALUES.LANGUAGES_KNOWN]: () => {
			this.loadLanguages(1, false);
		},
		[DROPDOWN_VALUES.VISA_STATUS]: () => {
			this.loadVisaStatus(1, false);
		},

		[DROPDOWN_VALUES.NATIONALITIES]: () => {
			this.loadCountries(1, false, DROPDOWN_VALUES.NATIONALITIES);
		},
		countryOfTheJob: () => {
			this.loadCountries(1, false, 'countryOfTheJob');
		},
		country: () => {
			this.loadCountries(1, false, 'country');
		},
		[DROPDOWN_VALUES.GENDER]: () => {
			this.loadGender(1, false);
		},
		[DROPDOWN_VALUES.MARITAL_STATUS]: () => {
			this.loadMartialStatuses(1, false);
		},
		[DROPDOWN_VALUES.JOB_QUESTIONS_GROUPS]: () => {
			this.loadJobQuestionGroups();
		},
		[DROPDOWN_VALUES.CONTRACT_TYPES]: () => {
			this.loadContractTypes(1, false);
		},
	};

	// i need this flag, because some time the html get loaded before adding controls to the form from javascript side, and that cause errors
	finishAddingBasicDetailsControls = false;
	language = LANGUAGE.EN;
	targetedOrgStructureEnabled = false;
	stageTemplatesEnabled = false;
	filteredHiringManagers: { [param: string]: string } = {};
	filteredBusinessPartners: Params = {};
	enableVisibiltyBoxOrgStructureUnits = false;
	contratJobTypeId = '';
	isNomineeShown = true;
	isSuperAdmin = false;
	isSiteEmployer = false;
	apiPaths = apiPaths;
	encodeURIComponent = encodeURIComponent;
	inviewsDropdowns: DynamicInput[] = [];
	inviewsLanguageDropdowns: DynamicInput[] = [];
	inviewsInterviewDropdown: DynamicInput = {
		key: 'inviews_interview',
		label: 'man_power_plan.inviews_interview',
		options: [],
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: { exists: true },
		config: { removeControllerOnDestroy: true },
	};
	inviewsLanguages: DynamicOption[] = [];
	inviewsInterviewsOptions: DynamicOption[] = [];
	isEmptyValue = isEmptyValue;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private fullNamePipe: FullNamePipe,
		public jobPostSubmitService: JobPostSubmitService,
		private ref: ChangeDetectorRef,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private jobTemplatesService: JobTemplateService,
		private jobQuestionsService: JobQuestionsService,
		private inputsGeneratorService: InputsGeneratorService,
		private listService: ListService,
		private formBuilder: FormBuilder,
		private jobPostFieldService: JobPostFieldService,
		public websiteSettingsService: WebsiteSettingsService,
		private applicationDetailService: ApplicationDetailService,
		private registrationFormService: RegistrationFormService,
		private usersService: UsersService,
		private translateService: TranslateService,
		public currentUserService: CurrentUserService,
		private currenciesService: CurrenciesService,
		private lookupsService: LookupsService,
		private translateFieldService: TranslateFieldService,
		private orgStructureService: OrgStructureService,
		private changeDetectorRef: ChangeDetectorRef,
		private inviewsService: InviewsService,
		private activatedRoute: ActivatedRoute,
		public salaryRangeService: SalaryRangeService,
		private getFieldTranslation: getFieldTranslationPipe,
		private hiringProgramsService: HiringProgramService,
		private modalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.jobId = this.activatedRoute?.snapshot?.paramMap?.get('id') || '';
		this.language = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.isSuperAdmin = this.currentUserService.isSuperAdmin();
		this.isSiteEmployer = this.currentUserService.isSiteEmployer();

		if (this.orgStructureList) {
			this.fillOrgStructValues();
		}
		if (this.isFullDetails) {
			this.loadFullDetailsDropdownValues();
			this.addSalaryScaleLevels({
				salaryScaleLevels: this.salaryScaleLevels,
				selectedUnits: this.formInitialValue?.salaryScaleLevels,
			});
		}
		this.loadJobTemplates();
		this.finishAddingBasicDetailsControls = true;
		this.loadLookups();
		this.loadWebsiteSettings();
		if (this.websiteSettings.enable_contract_type) {
			this.addContractTypeInput();
		}
		this.applyDisabledFieldsStatus();
		this.initializeInviewsJobs();
	}

	initializeInviewsJobs(): void {
		this.canEditInviewsJobs = this.inviewsService.canEditInviewsJobs();
		if (this.websiteSettings?.inviews_settings?.enabled) {
			this.loadInviewsJobs();
			this.loadInviewsLanguages();
			this.loadInviewsInterviews();
		}
	}

	loadWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		const {
			filter_by_org,
			targeted_org_structure_enabled,
			stage_templates_enabled,
			show_org_structure_unit,
			number_of_vacancies,
			prevent_adding_job_without_recruiter,
			hiring_program_enabled,
			enable_multi_level_approvals,
			hide_salary_scale,
		} = this.websiteSettings;
		this.hideSalaryScale = hide_salary_scale;
		this.isRecruiterDropdownRequired = prevent_adding_job_without_recruiter;
		this.filterByOrg = filter_by_org;
		this.targetedOrgStructureEnabled = targeted_org_structure_enabled;
		this.stageTemplatesEnabled = stage_templates_enabled;
		this.enableVisibiltyBoxOrgStructureUnits = show_org_structure_unit;
		this.isHiringProgramEnabled = hiring_program_enabled;
		this.form.controls.numberOfVacancies?.patchValue(number_of_vacancies);
		this.isMultiLevelApproval = enable_multi_level_approvals;
	}

	addContractTypeInput(): void {
		!this.extraDetailsFields.some(item => {
			return item.key === 'contract_type';
		})
			? this.extraDetailsFields.push({
					classes: 'col-md-6 mb-3',
					key: 'contract_type',
					label: 'contract_type',
					// its important to define options here so the field take it when you edit on it
					options: [],
					dropDownSearch: (event: any, field: JobPostField) => {
						field.lastRequestedPage = 0;
						this.loadContractTypes(1, false, event.data.term);
					},
					dropdownScrolledToEnd: (field: JobPostField) => {
						if (field.lastRequestedPage === this.contractTypesInfo.contractTypeList.nextPage) {
							return;
						}
						if (this.contractTypesInfo.contractTypeList.nextPage) {
							field.lastRequestedPage = this.contractTypesInfo.contractTypeList.nextPage;
							this.loadContractTypes(
								this.contractTypesInfo.contractTypeList.nextPage,
								true,
								this.contractTypesInfo.term,
							);
						}
					},
					lastRequestedPage: 0,
					lastScroll: 0,
			  })
			: '';
	}

	loadInviewsLanguages(): void {
		this.inviewsService
			.getLanguages({ apiLink: this.websiteSettings?.inviews_settings?.required_fields?.public_link })
			.subscribe(data => {
				this.inviewsLanguages = data.map(language => {
					return {
						_id: language.key || '',
						option: language.name,
						details: language,
					};
				});
				if (this.inviewsLanguageDropdowns.length) {
					this.updateInviewsLanguageDropdowns();
				}
			});
	}

	loadInviewsInterviews(): void {
		this.inviewsService.getInterviews().subscribe(data => {
			this.inviewsInterviewsOptions = data.map(interview => {
				return {
					_id: interview._id || '',
					option: interview.name,
					details: interview,
				};
			});
			const aiInviewsLanguage = this?.formInitialValue?.ai_inviews_language;
			if (aiInviewsLanguage) {
				this.inviewsInterviewDropdown.options = this.getInviewsInterviewsBasedOnLanguage({
					language: aiInviewsLanguage,
				});
				this.inviewsInterviewDropdown = { ...this.inviewsInterviewDropdown };
			}
		});
	}

	inviewsLanguageDropdownChanged({ inputKey, value }: { inputKey: string; value?: string }): void {
		// store inviews language in selectedInviewsData
		value ? (this.selectedInviewsData[inputKey] = value) : delete this.selectedInviewsData[inputKey];
		const currentDropdown = this.inviewsLanguageDropdowns.find(dropdown => dropdown.key === inputKey);
		if (currentDropdown) {
			currentDropdown.answer = value ? [value] : [];
		}
		const targetProfileKey = inputKey.replace('inviews_language', 'inviews_target_profile');

		// change interview options if language is changed for ai technical interview
		if (this.isAiTechnicalInterviewSelected({ dropdownKey: targetProfileKey })) {
			this.inviewsInterviewDropdown = {
				...this.inviewsInterviewDropdown,
				options: value ? this.getInviewsInterviewsBasedOnLanguage({ language: value }) : [],
				answer: [],
			};
			delete this.selectedInviewsData.inviews_interview;
			this.form.patchValue({ inviews_interview: undefined });
		}
	}

	getInviewsInterviewsBasedOnLanguage({ language = '' }: { language?: string }): DynamicOption[] {
		const languageName = this.inviewsLanguages.find(({ _id }) => _id === language)?.details.name as string;
		return this.inviewsInterviewsOptions.filter(interviewOption => {
			return interviewOption.details.language === languageName;
		});
	}

	/** MISK assessment: Inviews allows English interview language only (`key` is typically `en`). */
	private inviewsLanguageOptionsForProfileType(profileTypeKey?: string): DynamicOption[] {
		if (profileTypeKey === MISK_ASSESMENT) {
			return this.inviewsLanguages.filter(option => (option._id || '').toLowerCase() === 'en');
		}

		return this.inviewsLanguages;
	}

	/** Updates language `options` from `selectedInviewsData`; MISK may patch the form and call `inviewsLanguageDropdownChanged` (side effect for AI technical interviews). */
	private updateInviewsLanguageDropdowns(languageKeys?: string[]): void {
		const keysToUpdate = languageKeys?.length
			? languageKeys
			: this.inviewsLanguageDropdowns.map(dropdown => dropdown.key);

		if (!keysToUpdate.length) {
			return;
		}

		keysToUpdate.forEach(languageKey => {
			const languageDropdown = this.inviewsLanguageDropdowns.find(dropdown => dropdown.key === languageKey);
			if (!languageDropdown) {
				return;
			}

			const stageId = languageKey.replace('inviews_language', '');
			const targetProfile = this.selectedInviewsData?.[`inviews_target_profile${stageId}`] as
				| InviewsTargetedProfileGetModel
				| undefined;
			const profileTypeKey = (targetProfile?.target_profile_type as InviewsType | undefined)?.key;
			const options = this.inviewsLanguageOptionsForProfileType(profileTypeKey);
			languageDropdown.options = options;

			if (profileTypeKey === MISK_ASSESMENT && options.length) {
				const current = this.form?.value?.[languageKey] as string | undefined;
				if (!options.some(option => option._id === current)) {
					const fallback = options[0]._id;
					this.form.get(languageKey)?.patchValue(fallback);
					this.inviewsLanguageDropdownChanged({ inputKey: languageKey, value: fallback });
				}
			}
		});

		this.keyReference = Math.random();
	}

	private removeInviewsFormControls({ targetProfileKey }: { targetProfileKey: string }): void {
		const inviewsLanguageKey = targetProfileKey?.replace('inviews_target_profile', 'inviews_language');
		if (this.form?.contains(targetProfileKey)) {
			this.form.removeControl(targetProfileKey);
		}
		if (this.form?.contains(inviewsLanguageKey)) {
			this.form.removeControl(inviewsLanguageKey);
		}
	}

	inviewsStagesChanged(currentStages: Stage[]): void {
		const currentStageIds = new Set(currentStages.map(stage => stage._id));
		const deletedDropdowns = this.inviewsDropdowns?.filter((dropdown: DynamicInput) => {
			const prefix = 'inviews_target_profile';
			const dropdownStageId =
				dropdown.key && dropdown.key.startsWith(prefix) ? dropdown.key.slice(prefix.length) : '';
			return !currentStageIds.has(dropdownStageId);
		});
		deletedDropdowns.forEach((dropdown: DynamicInput) => {
			if (this.form.value?.[dropdown.key]) {
				this.inviewsDropdownChanged({ event: { id: this.form.value?.[dropdown.key] }, input: dropdown }, true);
			}
			this.removeInviewsFormControls({ targetProfileKey: dropdown.key });
		});
		this.inviewsDropdowns = currentStages.map(stage => {
			const targetProfile = this.selectedInviewsData?.[
				`inviews_target_profile${stage._id}`
			] as InviewsTargetedProfileGetModel;
			const { _id: targetProfileId, name: targetProfileName, target_profile_type } = targetProfile || {};
			if ((target_profile_type as InviewsType)?.key === AI_TECHNICAL_INTERVIEW) {
				const language = (this.selectedInviewsData?.[`inviews_language${stage._id}`] as string) || '';
				const aiInviewsInterview = this.selectedInviewsData?.inviews_interview as string;
				this.inviewsInterviewDropdown = {
					...this.inviewsInterviewDropdown,
					answer: [aiInviewsInterview],
					options: this.getInviewsInterviewsBasedOnLanguage({ language }),
				};
			}
			if (targetProfile) {
				this.modifyInviewsJobsOption(targetProfileId, true);
			}

			return {
				key: `inviews_target_profile${stage._id}`,
				answer: targetProfileId ? [targetProfileId] : [],
				label: stage.translations?.[this.language].name || stage.name,
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,

				options: this.inviewsOptions,
				config: {
					currentOption: targetProfile
						? { id: -1, key: targetProfileId, value: targetProfileName }
						: undefined,
				},
			} as DynamicInput;
		});
		this.inviewsLanguageDropdowns = currentStages.map(stage => {
			const languageValue = this.selectedInviewsData?.[`inviews_language${stage._id}`];

			return {
				key: `inviews_language${stage._id}`,
				answer: [languageValue],
				label: 'inviews.interview_language',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				options: this.inviewsLanguages,
				validations: { exists: !!this.selectedInviewsData?.[`inviews_target_profile${stage._id}`] },
			} as DynamicInput;
		});

		this.initializeInviewsData();
		this.updateInviewsLanguageDropdowns();
	}

	// disable/enable to prevent selection again for same job
	modifyInviewsJobsOption(stageValue: string, disabled: boolean): void {
		this.inviewsDropdowns.forEach(dropdown => {
			const chosenOption = dropdown.options?.find(option => {
				return option._id === stageValue;
			});
			if (chosenOption) {
				chosenOption.disabled = disabled;
			}
		});
	}

	fillOrgStructValues(selected: string = ''): void {
		let options = this.orgStructureList;
		if (selected) {
			options = options.filter(option => !option.deleted || (option.deleted && option._id === selected));
		}
		const deletedTranslation = this.translateService.instant('others.deleted');
		this.orgStructure.options = options.map((orgStructure, index) => {
			const deletedTag = orgStructure?.deleted ? ' - ' + deletedTranslation : '';
			return {
				key: orgStructure?._id,
				value: this.getFieldTranslation.transform(orgStructure) + deletedTag,
				id: index,
			};
		});
	}

	getRegistrationForms(): void {
		this.registrationFormService.getRegistrationFormList().subscribe(data => {
			this.registrationFormIncludesMissingValues.emit(
				this.checkIfCurrentRegistrationFormValuesAreMissing({ registrationFormList: data }),
			);
			this.registrationForms = data;
			this.registrationFormsDropdown.options = this.registrationForms.map((registrationForm, index) => {
				return {
					key: registrationForm._id,
					value: registrationForm.name,
					id: index,
				};
			});
		});
	}

	private checkIfCurrentRegistrationFormValuesAreMissing({
		registrationFormList,
	}: {
		registrationFormList: RegistrationForm[];
	}): boolean {
		const availableFormIds = new Set(registrationFormList.map(form => form._id));
		const selectedFormIds = this.formInitialValue?.jobseeker_registration_form ?? [];
		return selectedFormIds.some((formId: string) => !availableFormIds.has(formId));
	}

	loadCurrencies(params: { term?: string; loadDefault?: boolean }): void {
		this.currenciesService.getAllCurrencies({ name: params.term || '' }).subscribe(data => {
			this.populateDropdownValues(data, 'salaryCurrency');
			this.setPaidApplyCurrencyOptionsFromDocs({ docs: data?.docs || [] });
			if (params.loadDefault) {
				const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
				if (!this.form.value.salaryCurrency && websiteSettings.default_currency_obj) {
					this.assignDefaultCurrency(websiteSettings);
				}
				this.assignDefaultPaidApplyCurrencyIfEmpty({ websiteSettings });
			}
		});
	}

	assignDefaultCurrency(websiteSettings: WebsiteSettings): void {
		const currencyField = this.getExtraDetailsFieldSchema('salaryCurrency');
		if (currencyField) {
			const currentOption = {
				id: -1,
				key: websiteSettings.default_currency_obj?._id,
				value: websiteSettings.default_currency_obj?.name,
			};
			currencyField.configs = {
				currentOption,
			};
			const exists = currencyField.options?.some(
				option => option.key === websiteSettings.default_currency_obj?._id,
			);
			if (!exists) {
				currencyField.options?.unshift(currentOption);
			}
			this.form.patchValue({
				salaryCurrency: websiteSettings.default_currency_obj?._id,
			});
		}
	}

	loadJobTemplates(event?: any): void {
		this.jobTemplatesService.get({ name: event?.data?.term || '' }).subscribe((templates: JobTemplates) => {
			if (templates.docs.length) {
				this.jobTemplatesList = templates.docs;
				this.jobTemplates.options = templates.docs?.map((template: JobTemplate, index: number) => {
					return {
						id: index,
						key: template._id,
						value: template.title,
					};
				});
			}
		});
	}

	loadLookups(): void {
		this.lookupsService.getLookup([LOOKUPS.ALL_CITIES_OPTION, LOOKUPS.BOTH_GENDER_OPTION]).subscribe(lookups => {
			const allCitiesOption = lookups[LOOKUPS.ALL_CITIES_OPTION];
			const bothGendersOption = lookups[LOOKUPS.BOTH_GENDER_OPTION];
			const jobCityIndex = this.extraDetailsFields.findIndex(schema => schema.key === 'cityOfTheJob');

			const jobCitySchema = this.extraDetailsFields[jobCityIndex];
			this.extraDetailsFields[jobCityIndex] = {
				...jobCitySchema,
				configs: {
					...jobCitySchema?.configs,
					allOption: {
						_id: allCitiesOption?._id,
						label:
							allCitiesOption?.translations[this.currentUserService.getCurrentLanguage().toUpperCase()]
								?.job_post,
					},
				},
			};

			const genderSchemaIndex = this.extraDetailsFields.findIndex(schema => schema.key === 'gender');
			const genderSchema = this.extraDetailsFields[genderSchemaIndex];
			this.extraDetailsFields[genderSchemaIndex] = {
				...genderSchema,
				configs: {
					...genderSchema?.configs,
					allOption: {
						_id: bothGendersOption?._id,
						label:
							bothGendersOption?.translations[this.currentUserService.getCurrentLanguage().toUpperCase()]
								?.job_post,
					},
				},
			};
		});
	}

	loadJobQuestionGroups(term?: any): void {
		this.jobQuestionsService.getAll(1, { query: term || '' }).subscribe((questionsList: JobQuestions) => {
			this.jobQuestionsInfo = { jobQuestionsList: questionsList, term: term || '' };

			if (this.formInitialValue && this.formInitialValue.selectedQuestionnaires?.length) {
				this.formInitialValue.selectedQuestionnaires?.forEach((selectedQuestionnaire: JobQuestionsGroup) => {
					if (
						!questionsList.docs.find((question: JobQuestionsGroup) => {
							return question._id === selectedQuestionnaire?._id;
						})
					) {
						questionsList.docs.push(selectedQuestionnaire);
					}
				});
			}

			this.populateDropdownValues(questionsList, 'jobQuestionsGroups', false);
		});
	}

	getExtraDetailsFieldSchema(key: string): JobPostField | undefined {
		return this.getFieldByName(key, this.extraDetailsFields);
	}

	selectJobTemplate(event?: any): void {
		if (event?.id) {
			this.isFullDetails = true;
			this.isFullDetailsChanged.emit(this.isFullDetails);
			this.addSalaryScaleLevels({
				salaryScaleLevels: this.salaryScaleLevels,
				selectedUnits: this.formInitialValue?.salaryScaleLevels,
			});
			this.loadFullDetailsDropdownValues();

			this.jobTemplatesService.getTemplate(event?.id).subscribe((template: JobTemplate) => {
				this.jobApprovers = template.approvers;
				this.jobRecruiters = template.recruiters || [];
				this.jobHiringManagers = template.hiring_managers;
				this.jobBusinessPartners = template.business_partners;
				const sector = this.getExtraDetailsFieldSchema('sector');
				const functionalArea = this.getExtraDetailsFieldSchema('functionalArea');
				const salaryScaleUnits = template.salary_scale_units;
				if (template.sector) {
					this.selectedInviewsData.sector = template.sector?.inviews_id || '';
				}
				if (template.sector && !sector?.options?.some(option => option.key === template.sector?._id)) {
					sector?.options?.unshift({
						id: -1,
						key: template.sector._id || '',
						value: template.sector.job_post || template.sector.job_seeker || '',
					});
				}
				if (
					template.functional_area &&
					!functionalArea?.options?.some(option => option.key === template.functional_area._id)
				) {
					functionalArea?.options?.unshift({
						id: -1,
						key: template.functional_area._id || '',
						value: template.functional_area.job_post || template.functional_area.job_seeker,
					});
				}
				const minimumEducation = this.getExtraDetailsFieldSchema('minimumEducation');
				if (
					template.minimum_education &&
					!minimumEducation?.options?.some(option => option.key === template.minimum_education?._id)
				) {
					minimumEducation?.options?.unshift({
						id: -1,
						key: template.minimum_education?._id || '',
						value: template.minimum_education?.job_post || template.minimum_education?.job_seeker || '',
					});
				}
				const skills = this.getExtraDetailsFieldSchema('skills');
				template.skills?.forEach((skill, index) => {
					if (!skills?.options?.some(option => option.key === skill._id)) {
						skills?.options?.unshift({
							id: -1 - index,
							key: skill._id,
							value: skill.job_post || skill.job_seeker,
						});
					}
				});
				if (salaryScaleUnits) {
					this.addSalaryScaleLevels({
						salaryScaleLevels: this.salaryScaleLevels,
						selectedUnits: salaryScaleUnits,
					});
				}
				this.ref.detectChanges();
				this.form.patchValue({
					title: template?.translations?.[this.selectedLanguage]?.job_title || template.job_title,
					jobDescription:
						template?.translations?.[this.selectedLanguage]?.job_description || template.job_description,
					jobRequirements:
						template?.translations?.[this.selectedLanguage]?.job_requirements || template?.job_requirements,
					sector: template.sector?._id,
					job_code: template.job_code,
					functionalArea: template.functional_area?._id,
					orgStructure: template.org_structure,
					minimumEducation: template.minimum_education ? template.minimum_education?._id : null,
					skills: template.skills ? template.skills?.map(skill => skill._id) : null,
					yearsOfExperienceFrom: template.years_of_experience_from,
					yearsOfExperienceTo: template.years_of_experience_to,
				});
				if (this.websiteSettings?.template_job_code_immutable) {
					this.form?.controls?.job_code?.disable();
				}
				const orgExists = this.orgStructure.options?.some(option => option.key === template.org_structure);
				if (orgExists || !template.org_structure) {
					this.assignTemplateOrgStructure(template);
				} else {
					this.orgStructureService.getItem(template.org_structure).subscribe((orgStructure: OrgStructure) => {
						this.orgStructureList.unshift(orgStructure);
						this.updateOrgStructureList.emit(this.orgStructureList);
						this.orgStructure.options?.unshift({
							id: -1,
							key: orgStructure._id,
							value: this.getFieldTranslation.transform(orgStructure),
						});
						this.assignTemplateOrgStructure(template);
					});
				}
				this.languagesKnownData = template.languages;
				if (salaryScaleUnits) {
					this.salaryScaleUnitChanged();
				}
				this.templateChanged.emit(template);
			});
		}
	}
	ngOnChanges(changes: SimpleChanges): void {
		if (this.visibilityFormStatus) {
			this.addFormControlToFormGroup({ name: 'job_code', schema: this.jobCode, key: 'job_code' });
			this.addFormControlToFormGroup({ name: 'job_template', key: 'job_template' });
			this.addFormControlToFormGroup({ name: 'job_questions_groups', key: 'jobQuestionsGroups' });
			this.addFormControlToFormGroup({ name: 'orgStructure', key: 'org_structure', schema: this.orgStructure });
			this.addFormControlToFormGroup({ name: 'title', key: 'title', schema: this.title });
			this.addFormControlToFormGroup({
				name: 'numberOfVacancies',
				key: 'number_of_vacancies',
				schema: this.numberOfVacancies,
			});
			this.addFormControlToFormGroup({ name: 'budgeted', key: 'budgeted', schema: this.budgeted });
			this.addFormControlToFormGroup({
				name: 'isJobRequestLimited',
				key: 'jobRequestLimited',
				schema: this.isJobRequestLimited,
			});
			this.addFormControlToFormGroup({
				name: 'publishingDate',
				key: 'publishingDate',
				schema: this.isPublishDateVisible,
			});
			this.addFormControlToFormGroup({
				name: 'jobRequestStartDate',
				key: 'jobRequestLimited',
				schema: this.jobRequestStartDate,
			});
			this.addFormControlToFormGroup({
				name: 'jobRequestEndDate',
				key: 'jobRequestLimited',
				schema: this.jobRequestEndDate,
			});
			this.addFormControlToFormGroup({
				name: 'isGenderVisible',
				key: 'gender',
				schema: this.visibilityOnJobSeekersFields.isGenderVisible,
			});
			this.addFormControlToFormGroup({
				name: 'isMonthlySalaryVisible',
				key: 'monthly_salary_range',
				schema: this.visibilityOnJobSeekersFields.isMonthlySalaryVisible,
			});
			this.addFormControlToFormGroup({
				name: 'isMaritalStatusVisible',
				key: 'maritalStatus',
				schema: this.visibilityOnJobSeekersFields.isMaritalStatusVisible,
			});
			this.addFormControlToFormGroup({
				name: 'isDrivingLicenseVisible',
				key: 'drivingLicense',
				schema: this.visibilityOnJobSeekersFields.isDrivingLicenseVisible,
			});
			this.addFormControlToFormGroup({
				name: 'isExperienceLevelVisible',
				key: 'experienceLevel',
				schema: this.visibilityOnJobSeekersFields.isExperienceLevelVisible,
			});
			this.addFormControlToFormGroup({
				name: 'isEducationRequirementVisible',
				key: 'minimumEducation',
				schema: this.visibilityOnJobSeekersFields.isEducationRequirementVisible,
			});
			this.addFormControlToFormGroup({
				name: 'isJobTypeVisible',
				key: 'jobType',
				schema: this.visibilityOnJobSeekersFields.isJobTypeVisible,
			});
			this.addFormControlToFormGroup({
				name: 'isJoiningDateVisible',
				key: 'joining_date',
				schema: this.visibilityOnJobSeekersFields.isJoiningDateVisible,
			});
			this.addFormControlToFormGroup({
				name: 'isJobExpiryDateVisible',
				key: 'jobExpiryDate',
				schema: this.visibilityOnJobSeekersFields.isJobExpiryDateVisible,
			});
			this.addFormControlToFormGroup({
				name: 'isSectorVisible',
				key: 'sector',
				schema: this.visibilityOnJobSeekersFields.isSectorVisible,
			});
			this.addFormControlToFormGroup({
				name: 'similar_job_titles',
				key: 'similar_job_titles',
				schema: this.similarJobTitles,
			});
			this.addFormControlToFormGroup({
				name: 'similar_majors',
				key: 'similar_majors',
				schema: this.similarMajors,
			});
			// in full details mode
			this.addFormControlToFormGroup({
				name: this.registrationFormsDropdown.key,
				key: this.registrationFormsDropdown.key,
				schema: this.registrationFormsDropdown,
			});
			this.registerPaidApplyFormGroup();
			this.canShowExtraDetailsSection = this.jobExtraFields.some(jobExtraField => {
				return this.visibilityFormStatus?.[jobExtraField.key];
			});
		}
		if (this.jobPost) {
			const jobType = this.jobPost.extra_details?.job_type;
			if (jobType?.job_seeker?.includes(JOB_POST_CONTRACT_TYPE)) {
				this.contratJobTypeId = jobType._id;
			} else {
				this.contratJobTypeId = '';
			}
			this.JobTypesChanged({ value: this.contratJobTypeId });
		}
		if (this.isDisabled && this.suggestedJob === JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION) {
			this.form?.disable();
			this.isFormDisabled.emit({ value: true });
		}

		// show or hide nominee section in job form
		if (this.websiteSettings) {
			const { show_nominee_section } = this.websiteSettings;
			this.isNomineeShown =
				(!this.jobPost && show_nominee_section) ||
				(show_nominee_section && this.isCopy) ||
				(this.jobPost?.show_nominee_section && !this.isCopy);

			if (this.checkIfCantEditBeforePublish()) {
				// If jobExpiryDate Exists(because its required to be filled) ,then full details is filled before.
				if (this.isFullDetails && this.formInitialValue && this.formInitialValue?.jobExpiryDate) {
					this.form?.disable();
					this.canEditOnPublishChanged.emit(false);
					this.form.get('jobStartDate')?.enable();
					this.form.get('jobExpiryDate')?.enable();
					this.form.get('joiningDate')?.enable();
					this.form.get('immediately')?.enable();
				} else {
					// Basic will be disabled if  full details is not filled
					this.form?.get('job_code')?.disable();
					this.form?.get('job_template')?.disable();
					this.form?.get('orgStructure')?.disable();
					this.form?.get('recruiters')?.disable();
					this.form?.get('numberOfVacancies')?.disable();
					this.form?.get('budgeted')?.disable();
					this.canEditOnPublishChanged.emit(true);
				}
			}
		}

		if (this.form.controls.internalHiring) {
			const internalHiringValue =
				this.form.value?.internalHiring || this.formInitialValue?.internalHiring || 'both';
			this.form.controls.internalHiring.patchValue(internalHiringValue);
			if (this.isHiringProgramEnabled) {
				const hiringProgram = this.form.value?.hiring_program ?? this.formInitialValue?.hiring_program ?? null;
				this.form?.controls?.hiring_program?.patchValue(hiringProgram);
				this.loadHiringPrograms();
			}
		}

		if (
			this.formInitialValue?.visibleToJobseeker === undefined &&
			this.form.controls.visibleToJobseeker &&
			this.websiteSettings?.job_post_visibility !== JOB_VISABILITY.NEITHER
		) {
			this.form.controls.visibleToJobseeker.patchValue(
				this.websiteSettings?.job_post_visibility === JOB_VISABILITY.YES,
			);
		}
		if (changes?.formInitialValue?.currentValue?.jobseeker_registration_form) {
			this.registrationFormsData = [...this.formInitialValue?.jobseeker_registration_form];
			this.formInitialValue.jobseeker_registration_form = (this.formInitialValue
				?.jobseeker_registration_form as Array<RegistrationForm>).map(registrationForm => registrationForm._id);
		}
		if (changes?.jobExtraFields?.currentValue) {
			this.jobExtraFields = changes.jobExtraFields.currentValue;
		}
		if (changes?.formInitialValue?.currentValue) {
			this.initializeInviewsData();
			if (this.inviewsLanguageDropdowns?.length) {
				this.updateInviewsLanguageDropdowns();
			}
			this.stageTemplateId = this.formInitialValue.stage_template;
		}
		if (changes?.formInitialValue?.currentValue?.isJobRequestLimited !== undefined) {
			this.isJobRequestLimited.value = changes.formInitialValue.currentValue.isJobRequestLimited;
			this.setJobRequestEndDateValidators(changes?.formInitialValue?.currentValue?.isJobRequestLimited);

			if (this.isJobRequestLimited.value) {
				const endDate = yearMonthDay(changes?.formInitialValue?.currentValue?.jobRequestEndDate);
				if (this.today.getTime() > new Date(endDate).getTime()) {
					this.form.controls.numberOfVacancies.disable();
					this.salaryScaleLevelsFormGroup?.disable();
				}
			}
		}
		if (changes.orgStructureList?.currentValue && this.orgStructureList) {
			this.fillOrgStructValues();
		}
		if (changes?.formInitialValue?.currentValue?.orgStructure) {
			this.fillOrgStructValues(changes?.formInitialValue?.currentValue?.orgStructure);
		}

		if (changes.formInitialValue?.currentValue) {
			this.ref.detectChanges();
			this.form.patchValue({
				...this.formInitialValue,
				job_template: this.formInitialValue?.job_template?._id,
			});
			this.form.patchValue({
				isGenderVisible: this.formInitialValue.hiddenFields?.gender,
				isMaritalStatusVisible: this.formInitialValue.hiddenFields?.marital_status,
				isMonthlySalaryVisible: this.formInitialValue.hiddenFields?.monthly_salary_range,
				isJoiningDateVisible: this.formInitialValue.hiddenFields?.joining_date,
				isSectorVisible: this.formInitialValue.hiddenFields?.sector,
				isJobExpiryDateVisible: this.formInitialValue.hiddenFields?.expiry_date,
				isDrivingLicenseVisible: this.formInitialValue.hiddenFields?.driving_license,
				isExperienceLevelVisible: this.formInitialValue.hiddenFields?.experience_level,
				isEducationRequirementVisible: this.formInitialValue.hiddenFields?.minimum_education,
				isJobTypeVisible: this.formInitialValue.hiddenFields?.job_type,
				isLanguagesVisible: this.formInitialValue.hiddenFields?.languages,
				publishingDate: this.formInitialValue.hiddenFields?.date_published,
			});
			if (this.formInitialValue.orgStructure && this.adminList?.docs?.length) {
				this.form.get('orgStructure')?.setValue(this.formInitialValue.orgStructure);
				this.ref.detectChanges();
				this.assignOrgStructure();
			}
			if (this.formInitialValue?.job_template) {
				this.jobTemplates = {
					...this.jobTemplates,
					config: {
						...this.jobTemplates.config,
						currentOption: {
							id: -1,
							key: this.formInitialValue.job_template?._id,
							value: this.formInitialValue.job_template?.title,
						},
					},
				};
				if (this.websiteSettings?.template_job_code_immutable) {
					this.form?.controls?.job_code?.disable();
				}
			}
			if (this.formInitialValue?.jobExpiryDate) {
				const jobExpiryDate: Date = fromNgbDateToDate(this.formInitialValue.jobExpiryDate);
				const todayDate = new Date();
				if (this.isCopy && jobExpiryDate <= todayDate) {
					todayDate.setDate(this.dayOfTommorow);
					const tomorrowNgbDate = generateDateObject(todayDate);
					this.formInitialValue.jobExpiryDate = tomorrowNgbDate;
					this.form.get('jobExpiryDate')?.setValue(tomorrowNgbDate);
				} else if (!this.isCopy && jobExpiryDate <= todayDate) {
					this.changeValidationMinOnSchema(this.jobExpiryDateSchema, jobExpiryDate);
				}
			}
			if (this.formInitialValue?.joiningDate) {
				const startDate = fromNgbDateToDate(this.formInitialValue?.jobStartDate);
				this.changeValidationMinOnSchema(this.jobJoiningDateSchema, startDate);
			}

			if (this.formInitialValue?.salaryCurrencyItem) {
				const currencyField = this.getExtraDetailsFieldSchema('salaryCurrency');
				if (currencyField) {
					const currencyExists = currencyField.options?.find(
						currency => currency.key === this.formInitialValue.salaryCurrencyItem?._id,
					);
					if (!currencyExists?.value) {
						currencyField.options?.unshift({
							id: -1,
							key: this.formInitialValue.salaryCurrencyItem?._id,
							value:
								this.formInitialValue.salaryCurrencyItem?.translations?.[
									this.currentUserService.getCurrentLanguage()?.toUpperCase()
								]?.name || this.formInitialValue.salaryCurrencyItem.name,
						});
					}
				}
			}
			if (this.formInitialValue?.paidApplyCurrencyItem && this.isPaidApplyEnabled()) {
				const paidItem = this.formInitialValue.paidApplyCurrencyItem;
				const lang = this.currentUserService.getCurrentLanguage()?.toUpperCase();
				const label = paidItem?.translations?.[lang]?.name || paidItem?.name || paidItem?.job_post || '';
				const exists = this.paidApplyCurrencySchema.options?.some(o => o._id === paidItem?._id);
				if (!exists && paidItem?._id) {
					this.paidApplyCurrencySchema = {
						...this.paidApplyCurrencySchema,
						options: [
							{ _id: paidItem._id, option: label },
							...(this.paidApplyCurrencySchema.options || []),
						],
					};
				}
			}
			if (!this.jobPost?.extra_details?.targeted_date_internal_hiring) {
				this.formInitialValue = { ...this.formInitialValue, convertToBePublicDate: null };
			}
			[...this.jobPostFieldService.dropdownFields, ...this.jobPostFieldService.tagsFields].forEach(fieldName => {
				const fieldObject = this.getExtraDetailsFieldSchema(fieldName);
				if (fieldObject) {
					this.checkIfOptionsContainItem(fieldObject.options || [], fieldName);
				}
			});
			if (this.formInitialValue.immediately) {
				this.form.get('immediately')?.setValue(true);
				const joiningDateIndex = this.extraDetailsFields.findIndex(field => {
					return field.groupLabel === 'joining_date';
				});
				const joiningDate = this.extraDetailsFields[joiningDateIndex];

				if (joiningDate) {
					joiningDate.children = [{ classes: 'col-md-5', key: 'immediately' }];
					this.extraDetailsFields.splice(joiningDateIndex, 1, { ...joiningDate });
					this.ref.detectChanges();
				}
			}
			if (this.isPaidApplyEnabled()) {
				this.patchPaidApplyGroupFromFormInitialValue();
			}
		}
		if (changes.jobTemplatesList?.currentValue) {
			this.jobTemplates.options = changes.jobTemplatesList?.currentValue?.docs?.map(
				(template: any, index: number) => {
					return {
						id: index,
						key: template._id,
						value: template.title,
					};
				},
			);
		}
		if (changes.isFullDetails?.currentValue) {
			this.setDefaultValues(this.websiteSettings);
			this.loadFullDetailsDropdownValues();
			if (this.salaryScaleLevels.length) {
				this.addSalaryScaleLevels({
					salaryScaleLevels: this.salaryScaleLevels,
					selectedUnits: this.formInitialValue?.salaryScaleLevels,
				});
			}
		}
		if (changes.salaryScaleLevels?.currentValue?.length && this.isFullDetails) {
			// add salaryScaleLevels
			this.addSalaryScaleLevels({
				salaryScaleLevels: this.salaryScaleLevels,
				selectedUnits: this.formInitialValue?.salaryScaleLevels,
			});
		}
		if (changes.websiteSettings?.currentValue) {
			// this means this is a new job, set the default values according to website settings
			this.setDefaultValues(this.websiteSettings);
		}

		if (changes.formInitialValue?.currentValue?.recruitersItem) {
			this.jobRecruiters = changes.formInitialValue?.currentValue.recruitersItem;
		}

		if (changes.formInitialValue?.currentValue?.levelsApproversItem) {
			this.jobApprovers = this.formInitialValue.levelsApproversItem;
		}

		if (changes?.formInitialValue?.currentValue?.countryOfTheJobItem) {
			this.selectedCountry = changes?.formInitialValue?.currentValue?.countryOfTheJobItem?._id;
			this.selectedInviewsData.country =
				changes?.formInitialValue?.currentValue?.countryOfTheJobItem?.inviews_id || '';
			this.loadCountryCities(1, true);
		}

		if (
			this.hideSalaryScale &&
			this.currentUserService?.isHiringManager() &&
			!this.currentUserService?.isRecruiter() &&
			!this.isSuperAdmin &&
			!this.isSiteEmployer
		) {
			const monthlySalaryRange = this.extraDetailsFields.find(extraDetailsField => {
				return extraDetailsField.groupLabel === 'monthly_salary_range';
			});

			if (monthlySalaryRange) {
				monthlySalaryRange.children = [];
				monthlySalaryRange.visibilityField = 'false';
			}
		}
		if (this.formInitialValue?.targetedOrgStructuresItems) {
			const currentOption = this.formInitialValue.targetedOrgStructuresItems?.map(
				(orgStructure: OrgStructure, index: number) => {
					return {
						id: index,
						key: orgStructure._id,
						value: this.getFieldTranslation.transform(orgStructure),
					};
				},
			);
			this.targetedOrgStructures = {
				...this.targetedOrgStructures,
				config: {
					...this.targetedOrgStructures.config,
					currentOption,
				},
			};
		}
		// in case if the value is outside of dropdown values scope
		if (this.formInitialValue?.jobseeker_registration_form && this.registrationFormsData) {
			this.registrationFormsDropdown = {
				...this.registrationFormsDropdown,
				config: {
					...this.registrationFormsDropdown?.config,
					currentOption: this.registrationFormsData.map(registrationForm => {
						return {
							id: -1,
							key: registrationForm._id,
							value: registrationForm.name,
						};
					}),
				},
			};
		}
		this.applyDisabledFieldsStatus();
		this.formatConvertToPublicDate();
	}

	loadHiringPrograms(): void {
		this.hiringProgramsService
			.getAllHiringPrograms({ internal_hiring: this.form.getRawValue().internalHiring, limit: 1000 })
			.subscribe(({ docs }) => {
				this.hiringProgramsList = docs;
				this.hiringProgramDropdown = this.hiringProgramsService.getHiringProgramInput({
					hiringPrograms: docs,
				});
			});
	}

	getHiringProgramOptions({ hiringPrograms }: { hiringPrograms: HiringProgramModel[] }): DynamicOption[] {
		return hiringPrograms.map(({ _id, translations }) => {
			return { _id, option: translations?.[this.language]?.name };
		});
	}

	checkIfCantEditBeforePublish(): boolean {
		return (
			this.currentUserService.isRecruiter() &&
			!this.isSuperAdmin &&
			!this.isSiteEmployer &&
			this.isPublish &&
			!this.websiteSettings.edit_job_on_publish &&
			!this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE) &&
			this.suggestedJob === JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION
		);
	}

	assignOrgStructure(): void {
		this.updateOrgStructureRelatedData({ id: this.formInitialValue.orgStructure }).subscribe(() => {
			this.ref.detectChanges();
			this.form.patchValue({
				...this.formInitialValue,
				job_template: this.formInitialValue?.job_template?._id,
			});
			this.selectedOrgStructure?.levels.forEach((level: Level, index: number) => {
				this.onOrgStructureLevelUnitSelected(level, true); // must be true to show data in job form after importing
				this.orgStructureLevelApproverSchemas[index] = {
					...this.orgStructureLevelApproverSchemas[index],
					config: {
						...this.orgStructureLevelApproverSchemas[index].config,
						currentOption: (this.jobApprovers || [])
							.find(
								(unitLevel: Approver) =>
									unitLevel?.unit_id ===
									this.orgStructureLevelControlLevels?.get(
										this.jobPostSubmitService?.getLevelControlName('orgStructureLevels', level),
									)?.value,
							)
							?.admins?.map((admin: Admin) => {
								return {
									id: 0,
									key: admin._id,
									value: admin.full_name,
								};
							}),
					},
				};
				this.orgStructureLevelHiringManagersSchemas[index] = {
					...this.orgStructureLevelHiringManagersSchemas[index],
					config: {
						...this.orgStructureLevelHiringManagersSchemas[index].config,
						currentOption: (this.jobHiringManagers || [])[index]?.admins?.map((admin: Admin) => {
							return {
								id: 0,
								key: admin._id,
								value: admin.full_name,
							};
						}),
					},
				};
				this.orgStructureLevelBusinessPartnersSchemas[index] = {
					...this.orgStructureLevelBusinessPartnersSchemas[index],
					config: {
						...this.orgStructureLevelBusinessPartnersSchemas[index].config,
						currentOption: (this.jobBusinessPartners || [])[index]?.admins?.map((admin: Admin) => {
							return {
								id: 0,
								key: admin._id,
								value: admin.full_name,
							};
						}),
					},
				};
			});
		});
	}

	assignTemplateOrgStructure(template: JobTemplate): void {
		if (!this.visibilityFormStatus?.org_structure) {
			return;
		}
		this.updateOrgStructureRelatedData({ id: template.org_structure }, true).subscribe(() => {
			this.ref.detectChanges();
			const orgStructureLevels = this.selectedOrgStructure?.levels.reduce((acc: any, current, index) => {
				const key = this.jobPostSubmitService.getLevelControlName('orgStructureLevels', current);
				acc[key] = template.org_structure_units ? template.org_structure_units[index] : undefined;
				return acc;
			}, {});
			this.form.patchValue({
				...(orgStructureLevels && { orgStructureLevels }),
			});
			if (!orgStructureLevels) {
				this.form.get('orgStructureLevels')?.reset();
				this.form.get('orgStructureLevels')?.enable();
			}
			this.selectedOrgStructure?.levels.forEach((level, index) => {
				this.onOrgStructureLevelUnitSelected(level, true);
				this.orgStructureLevelControlLevelApprover
					?.get(this.jobPostSubmitService.getLevelControlName('orgStructureLevelApprovers', level))
					?.setValue((template?.approvers || [])[index]?.admins?.map((approver: Admin) => approver._id));
				this.orgStructureLevelHiringManagers
					?.get(this.jobPostSubmitService.getLevelControlName('orgStructureLevelHiringManagers', level))
					?.setValue(
						(template?.hiring_managers || [])[index]?.admins?.map((approver: Admin) => approver._id),
					);
				this.orgStructureLevelBusinessPartners
					?.get(this.jobPostSubmitService.getLevelControlName('orgStructureLevelBusinessPartners', level))
					?.setValue(
						(template?.business_partners || [])[index]?.admins?.map((partner: Admin) => partner._id),
					);
				this.orgStructureLevelApproverSchemas[index] = {
					...this.orgStructureLevelApproverSchemas[index],
					config: {
						...this.orgStructureLevelApproverSchemas[index].config,
						currentOption: (this.jobApprovers || [])[index]?.admins?.map((admin: Admin) => {
							return {
								id: 0,
								key: admin._id,
								value: admin.full_name,
							};
						}),
					},
				};
				this.orgStructureLevelHiringManagersSchemas[index] = {
					...this.orgStructureLevelHiringManagersSchemas[index],
					config: {
						...this.orgStructureLevelHiringManagersSchemas[index].config,
						currentOption: (this.jobHiringManagers || [])[index]?.admins?.map((admin: Admin) => {
							return {
								id: 0,
								key: admin._id,
								value: admin.full_name,
							};
						}),
					},
				};
				this.orgStructureLevelBusinessPartnersSchemas[index] = {
					...this.orgStructureLevelBusinessPartnersSchemas[index],
					config: {
						...this.orgStructureLevelBusinessPartnersSchemas[index].config,
						currentOption: (this.jobBusinessPartners || [])[index]?.admins?.map((admin: Admin) => {
							return {
								id: 0,
								key: admin._id,
								value: admin.full_name,
							};
						}),
					},
				};
			});
			this.ref.detectChanges();
			this.form.patchValue({
				recruiters: this.jobRecruiters.map((admin: Admin) => admin._id),
			});
			if (this.recruiters) {
				this.recruiters = {
					...this.recruiters,
					config: {
						...this.recruiters.config,
						currentOption: this.jobRecruiters?.map((admin: Admin) => {
							return {
								id: 0,
								key: admin._id,
								value: admin.full_name,
							};
						}),
					},
					validation: { required: this.isRecruiterDropdownRequired },
				};
			}
		});
	}

	salaryScaleUnitChanged(): void {
		// get selected scale units from salaryScaleLevels control
		const selectedScaleUnits: string[] = Object.values(this.form.value.salaryScaleLevels).filter(
			selectedUnit => selectedUnit,
		) as string[];
		// if there is nothing selected, clear the fields
		if (!selectedScaleUnits.length) {
			this.form.get('expectedMonthlySalaryFrom')?.setValue('');
			this.form.get('expectedMonthlySalaryTo')?.setValue('');
		} else {
			this.applicationDetailService
				.generateSalaryScale({ units: selectedScaleUnits })
				.subscribe((data: SalaryRange) => {
					if (data.range_from) {
						this.form.get('expectedMonthlySalaryFrom')?.setValue(data.range_from);
					} else {
						this.form.get('expectedMonthlySalaryFrom')?.setValue('');
					}
					if (data.range_to) {
						this.form.get('expectedMonthlySalaryTo')?.setValue(data.range_to);
					} else {
						this.form.get('expectedMonthlySalaryTo')?.setValue('');
					}
				});
		}
	}

	setDefaultValues(websiteSettings: WebsiteSettings): void {
		const websiteSettingsDefaultValues = websiteSettings?.default_values;
		const {
			job_post_sector,
			job_post_nationality,
			job_post_city,
			job_post_country_of_residence,
			job_post_visa_status,
			job_post_minimum_education,
			job_post_job_type,
		} = websiteSettingsDefaultValues || {};

		if (websiteSettingsDefaultValues) {
			this.ref.detectChanges();
			this.form.patchValue({
				sector: job_post_sector?._id,
				...(job_post_nationality?._id && {
					nationalities: [job_post_nationality?._id],
				}),
				country: job_post_country_of_residence?._id,
				countryOfTheJob: job_post_country_of_residence?._id,
				cityOfTheJob: job_post_city ? [job_post_city?._id] : [],
				visaStatus: job_post_visa_status?._id,
				minimumEducation: job_post_minimum_education?._id,
				jobType: job_post_job_type?._id,
			});
			if (job_post_country_of_residence) {
				this.selectedCountry = job_post_country_of_residence._id;
				this.loadCountryCities(1, false);
			}
			this.setupDefaultFieldsCurrentOptions(websiteSettings);
		}
	}

	setupDefaultFieldsCurrentOptions(websiteSettings: WebsiteSettings): void {
		const {
			job_post_sector,
			job_post_nationality,
			job_post_country_of_residence,
			job_post_minimum_education,
			job_post_job_type,
		} = websiteSettings?.default_values || {};
		// sector
		const sectorField = this.getExtraDetailsFieldSchema('sector');
		if (job_post_sector && sectorField) {
			this.setupFieldCurrentOption(sectorField, job_post_sector);
		}
		// nationality
		const nationalitiesField = this.getExtraDetailsFieldSchema('nationalities');
		if (job_post_nationality && nationalitiesField) {
			this.setupFieldCurrentOption(nationalitiesField, job_post_nationality);
		}
		// country of residence
		const countryField = this.getExtraDetailsFieldSchema('country');
		if (job_post_country_of_residence && countryField) {
			this.setupFieldCurrentOption(countryField, job_post_country_of_residence);
		}
		// country of the job
		const countryOfTheJobField = this.getExtraDetailsFieldSchema('countryOfTheJob');
		if (job_post_country_of_residence && countryOfTheJobField) {
			this.setupFieldCurrentOption(countryOfTheJobField, job_post_country_of_residence);
		}
		const minimumEducationField = this.getExtraDetailsFieldSchema('minimumEducation');
		if (job_post_minimum_education && minimumEducationField) {
			this.setupFieldCurrentOption(minimumEducationField, job_post_minimum_education);
		}
		const jobTypeField = this.getExtraDetailsFieldSchema('jobType');
		if (job_post_job_type && jobTypeField) {
			this.setupFieldCurrentOption(jobTypeField, job_post_job_type);
		}
	}

	translateField(item: any, key: string): string {
		return this.translateFieldService.translateField(item, key);
	}

	setupFieldCurrentOption(field: JobPostField, valueFromSettings: DropdownListItem): void {
		if (!field.options?.some(option => option.key === valueFromSettings._id)) {
			field.options?.push({
				id: -1,
				key: valueFromSettings._id,
				value: this.translateField(valueFromSettings, 'job_post'),
			});
		}
	}

	loadDropdownByFieldName(fieldName?: any): void {
		const dropdownFn = this.dropDownValues?.[fieldName];
		if (dropdownFn) {
			dropdownFn();
		}
	}
	loadFullDetailsDropdownValues(): void {
		// make sure to load them one time only
		if (!this.dropdownValuesLoaded) {
			this.dropdownValuesLoaded = true;
			this.extraDetailsFields.forEach(field => this.loadDropdownByFieldName(field.key));
			this.getRegistrationForms();
			this.loadBenefits();
			this.loadCurrencies({ loadDefault: true });
			this.loadTargetedOrgStructures();
		}
		if (!this.stageTemplatesEnabled) {
			this.getStages();
		}
	}

	onOrgStructureChange(event: { id: string; input?: Input }): void {
		this.updateOrgStructureRelatedData(event, false, true).subscribe(() => {});
	}

	updateOrgStructureRelatedData(
		event: { id: string; input?: Input },
		fromTemplate = false,
		isOnOrgStructerDropDownChange = false,
	): Observable<void> {
		return new Observable(subscriber => {
			this.selectedOrgStructure =
				this.orgStructureList.find(orgStructure => {
					return orgStructure._id === event.id;
				}) || null;
			this.orgStructureLevelsObj = {};
			this.selectedOrgStructure?.levels.forEach(level => {
				this.orgStructureLevelsObj[level._id] = {};
				this.orgStructureLevelsObj[level._id].hiringManager = '';
				this.orgStructureLevelsObj[level._id].businessPartner = '';
				this.orgStructureLevelsObj[level._id].approver = '';
			});
			this.orgStructureLevelSchemas = [];
			this.orgStructureLevelHiringManagersSchemas = [];
			this.orgStructureLevelBusinessPartnersSchemas = [];
			this.orgStructureLevelApproverSchemas = [];
			if (this.selectedOrgStructure) {
				const params = [{ name: 'status', value: 'active' }];
				if (
					this.filterByOrg || this.websiteSettings.multi_employer_enabled
						? !this.isSiteEmployer
						: !this.isSuperAdmin
				) {
					params.push({
						name: 'org_structures',
						value: this.selectedOrgStructure._id,
					});
				}
				this.addLevelsFormGroup();
				combineLatest([
					this.usersService.getAdminWithRole(FIXED_ROLES_KEYS.HIRING_MANAGER, params),
					this.usersService.getAdminWithRole(FIXED_ROLES_KEYS.RECRUITER, params),
					this.usersService.getAdminWithRole(FIXED_ROLES_KEYS.BUSINESS_PARTNER, params),
				]).subscribe(([hiringManagers, recruiters, businessPartners]) => {
					this.hiringManagersList = hiringManagers;
					this.recruitersList = recruiters;
					this.businessPartnersList = businessPartners;
					this.addLevelApproversFormGroup();
					if (!this.suggestedJob || this.suggestedJob === JOB_SUGGESTION_ACTION.CONVERT_SUGGESTED_JOB) {
						this.setRecruitersInDropdown(fromTemplate, isOnOrgStructerDropDownChange);
					}
					this.addLevelHiringManagersFormGroup();
					this.addLevelBusinessPartnersFormGroup();
					if (this.isDisabled) {
						this.form?.disable();
					}
					if (this.checkIfCantEditBeforePublish()) {
						this.form?.get('orgStructureLevelApprovers')?.disable();
						this.form?.get('orgStructureLevelHiringManagers')?.disable();
						this.form?.get('orgStructureLevelBusinessPartners')?.disable();
						this.form?.get('orgStructureVisibilityLevels')?.disable();
						this.form?.get('orgStructureLevels')?.disable();
						this.form?.get('recruiters')?.disable();
					}
					subscriber.next();
				});
			} else {
				this.form.removeControl('orgStructureLevels');
				this.form.removeControl('orgStructureLevelHiringManagers');
				this.form.removeControl('orgStructureLevelBusinessPartners');
				this.form.removeControl('orgStructureLevelApprovers');
				this.orgStructureLevelSchemas = [];
				this.orgStructureLevelHiringManagersSchemas = [];
				this.orgStructureLevelBusinessPartnersSchemas = [];
				this.orgStructureLevelApproverSchemas = [];
				subscriber.next();
			}
		});
	}

	addLevelsFormGroup(): void {
		if (this.selectedOrgStructure) {
			// delete all orgStructureLevel and orgStructureVisibilityLevels controls
			this.form.removeControl('orgStructureVisibilityLevels');
			this.form.removeControl('orgStructureLevels');
			// add level controls from the new selected ogr structure
			this.orgStructureLevelSchemas = [];
			this.orgStructureVisibilityLevels = [];
			const visiblityFormGroup = {};
			const formGroup = {};
			this.selectedOrgStructure.levels.forEach((level, index) => {
				const orgStructureVisibilityUnit = new Checkbox({
					key: this.jobPostSubmitService.getLevelControlName('orgStructureVisibilityLevels', level),
					label: 'man_power_plan.visibility',
					value: false,
					config: {
						labelClasses: 'mx-0 ',
						hideTopLabel: true,
						isSwitch: true,
						switchSize: 'sm',
					},
				});

				const schema = new Dropdown({
					key: this.jobPostSubmitService.getLevelControlName('orgStructureLevels', level),
					label: level.name,
					placeholder: 'others.select',
					// only the first level is required
					validation: {
						required: index === 0,
					},
					config: {
						hideTopLabel: true,
					},
					// show units for the first level only, other levels' units will be shown based on the parent level selection
					options:
						index === 0
							? (level.units as Array<Unit>).map((unit, unitIndex) => {
									return {
										id: unitIndex,
										key: unit._id || '',
										value: unit.name || '',
									};
							  })
							: [],
				});

				this.orgStructureVisibilityLevels.push(orgStructureVisibilityUnit);
				this.orgStructureLevelSchemas.push(schema);

				visiblityFormGroup[
					this.jobPostSubmitService.getLevelControlName('orgStructureVisibilityLevels', level)
				] = this.inputsGenerator.generateFormControl(orgStructureVisibilityUnit);

				formGroup[
					this.jobPostSubmitService.getLevelControlName('orgStructureLevels', level)
				] = this.inputsGenerator.generateFormControl(schema);
			});

			const levelsFormControlsGroup = this.fb.group(formGroup);
			const visibiltyLevelsFormControlsGroup = this.fb.group(visiblityFormGroup);

			this.form.addControl('orgStructureLevels', levelsFormControlsGroup);
			this.form.addControl('orgStructureVisibilityLevels', visibiltyLevelsFormControlsGroup);
		}
	}

	addLevelApproversFormGroup(): void {
		if (this.selectedOrgStructure) {
			// delete all orgStructureLevelApprovers control
			this.form.removeControl('orgStructureLevelApprovers');
			// add Approvers controls from the new selected ogr structure
			this.orgStructureLevelApproverSchemas = [];
			const formGroup = {};
			this.selectedOrgStructure.levels.forEach(level => {
				const schema = new Dropdown({
					key: this.jobPostSubmitService.getLevelControlName('orgStructureLevelApprovers', level),
					label: '',
					placeholder: 'others.select',
					config: {
						multiple: true,
						isSearchable: true,
						hideTopLabel: true,
					},
					// here we need to filter approvers dropdown to show the selected
					options: this.adminList?.docs.map((admin, adminIndex) => {
						return {
							id: adminIndex,
							key: admin._id,
							value: this.fullNamePipe.transform(admin as any),
						};
					}),
				});
				this.orgStructureLevelApproverSchemas.push(schema);
				formGroup[
					this.jobPostSubmitService.getLevelControlName('orgStructureLevelApprovers', level)
				] = this.inputsGenerator.generateFormControl(schema);
			});
			const levelsFormControlsGroup = this.fb.group(formGroup);
			levelsFormControlsGroup.disable();
			this.form.addControl('orgStructureLevelApprovers', levelsFormControlsGroup);
		}
	}
	addLevelHiringManagersFormGroup(): void {
		if (this.selectedOrgStructure) {
			// delete all orgStructureLevelHiringManagers controls
			this.form.removeControl('orgStructureLevelHiringManagers');
			// add HiringManagers controls from the new selected ogr structure
			this.orgStructureLevelHiringManagersSchemas = [];
			const formGroup = {};
			// prepare selected hiring managers
			this.hiringManagersOptions = [];
			this.formInitialValue?.hiringManagersItem?.forEach((hiringManagerItem: any) => {
				hiringManagerItem?.admins?.forEach((admin: any, index: number) => {
					this.hiringManagersOptions.push({
						id: this.hiringManagersList?.docs.length || index,
						key: admin._id,
						value: admin.full_name,
					});
				});
			});
			this.selectedOrgStructure.levels.forEach(level => {
				const schema = new Dropdown({
					key: this.jobPostSubmitService.getLevelControlName('orgStructureLevelHiringManagers', level),
					label: '',
					placeholder: 'others.select',
					config: {
						multiple: true,
						hideTopLabel: true,
						isSearchable: true,
						currentOption: this.hiringManagersOptions,
					},
					// here we need to filter approvers dropdown to show the selected
					options: [],
				});
				this.orgStructureLevelHiringManagersSchemas.push(schema);
				formGroup[
					this.jobPostSubmitService.getLevelControlName('orgStructureLevelHiringManagers', level)
				] = this.inputsGenerator.generateFormControl(schema);
			});
			const levelsFormControlsGroup = this.fb.group(formGroup);
			levelsFormControlsGroup.disable();
			this.form.addControl('orgStructureLevelHiringManagers', levelsFormControlsGroup);
		}
	}
	addLevelBusinessPartnersFormGroup(): void {
		if (this.selectedOrgStructure) {
			// delete all orgStructureLevelBusinessPartners controls
			this.form.removeControl('orgStructureLevelBusinessPartners');
			// add Business Partners controls from the new selected ogr structure
			this.orgStructureLevelBusinessPartnersSchemas = [];
			const formGroup = {};
			this.businessPartnersOptions = [];
			this.formInitialValue?.businessPartnersItem?.forEach((businessPartnerItem: any) => {
				businessPartnerItem?.admins?.forEach((admin: Admin, index: number) => {
					this.businessPartnersOptions.push({
						id: this.businessPartnersList?.docs.length || index,
						key: admin._id,
						value: admin.full_name,
					});
				});
			});
			this.selectedOrgStructure.levels.forEach(level => {
				const schema = new Dropdown({
					key: this.jobPostSubmitService.getLevelControlName('orgStructureLevelBusinessPartners', level),
					label: '',
					placeholder: 'others.select',
					config: {
						multiple: true,
						hideTopLabel: true,
						isSearchable: true,
						currentOption: this.businessPartnersOptions,
					},
					options: [],
				});
				this.orgStructureLevelBusinessPartnersSchemas.push(schema);
				formGroup[
					this.jobPostSubmitService.getLevelControlName('orgStructureLevelBusinessPartners', level)
				] = this.inputsGenerator.generateFormControl(schema);
			});
			const levelsFormControlsGroup = this.fb.group(formGroup);
			levelsFormControlsGroup.disable();
			this.form.addControl('orgStructureLevelBusinessPartners', levelsFormControlsGroup);
		}
	}
	get orgStructureLevelControlLevels(): FormGroup {
		return this.form.controls.orgStructureLevels as FormGroup;
	}

	get orgStructureLevelControlLevelApprover(): FormGroup {
		return this.form.controls.orgStructureLevelApprovers as FormGroup;
	}

	get orgStructureLevelHiringManagers(): FormGroup {
		return this.form.controls.orgStructureLevelHiringManagers as FormGroup;
	}

	get orgStructureLevelBusinessPartners(): FormGroup {
		return this.form.controls.orgStructureLevelBusinessPartners as FormGroup;
	}

	get visibilityOrgStructureLevels(): FormGroup {
		return this.form.controls.orgStructureVisibilityLevels as FormGroup;
	}

	get isHiringManagersSelected(): boolean {
		if (this.jobPostSubmitService.canEditHiringManagers) {
			return Object.values(this.orgStructureLevelHiringManagers?.value || {}).some(
				(value?: unknown) => value && Array.isArray(value) && value?.length,
			);
		} else {
			return !!this.selectedOrgStructure?.levels?.some((level: Level) => {
				return this.orgStructureLevelsObj[level._id]?.hiringManager?.length;
			});
		}
	}

	refreshInviewsDropdownsOptions(initializeOptions = true): void {
		this.keyReference = Math.random();
		if (initializeOptions) {
			this.inviewsDropdowns?.forEach(dropdown => {
				dropdown.options = this.inviewsOptions;
			});
		}
		this.inviewsDropdowns = [...this.inviewsDropdowns];
	}

	resetChildLevelsInOrgStructer({ fromLevel }: { fromLevel: Level }): void {
		if (!this.selectedOrgStructure?.levels?.length) {
			return;
		}
		const levels = this.selectedOrgStructure.levels;
		const { getLevelControlName } = this.jobPostSubmitService;
		const currentIndex = levels.indexOf(fromLevel);
		levels.slice(currentIndex + 1).forEach((level: Level) => {
			const key = getLevelControlName('orgStructureLevels', level);
			this.orgStructureLevelControlLevels.get(key)?.reset();
			this.resetAndDisableLevelApproversAndHiringManagers(level);
		});
	}

	onOrgStructureLevelUnitSelected(level: Level, firstCall?: boolean): void {
		// here we need to set the selected approver in the approvers list in the corresponding level
		const selectedUnitId = this.orgStructureLevelControlLevels.get(
			this.jobPostSubmitService.getLevelControlName('orgStructureLevels', level),
		)?.value;
		const selectedUnit = (level.units as Array<Unit>).find(unit => {
			return unit._id === selectedUnitId;
		});
		if (this.selectedOrgStructure && !firstCall) {
			this.resetChildLevelsInOrgStructer({ fromLevel: level });
		}
		if (selectedUnit) {
			const hiringManagerSchema = this.orgStructureLevelHiringManagersSchemas.find(
				schema =>
					schema.key ===
					this.jobPostSubmitService.getLevelControlName('orgStructureLevelHiringManagers', level),
			);
			if (!firstCall) {
				this.orgStructureLevelApproverSchemas.forEach(schema => {
					if (
						schema.key ===
						this.jobPostSubmitService.getLevelControlName('orgStructureLevelApprovers', level)
					) {
						if (this.isMultiLevelApproval) {
							this.approversLevels[level._id] = selectedUnit?.approvers?.approvers?.map(
								({ admins }: FinalApprovers) => {
									return { unit_id: selectedUnit._id, admins };
								},
							);
						}
						selectedUnit?.approvers?.approvers?.forEach((approverLevel: FinalApprovers) => {
							approverLevel.admins.forEach(({ _id, full_name }) => {
								if (!schema.options?.some((option: Option) => option.key === _id)) {
									schema.options?.push({
										id: -1,
										key: _id,
										value: full_name,
									});
								}
							});
						});
					}
				});
				this.orgStructureLevelHiringManagersSchemas.forEach(schema => {
					if (
						schema.key ===
						this.jobPostSubmitService.getLevelControlName('orgStructureLevelHiringManagers', level)
					) {
						selectedUnit?.hiring_managers?.forEach((hiringManager: Admin) => {
							if (!schema.options?.some((option: Option) => option.key === hiringManager._id)) {
								schema.options?.push({
									id: -1,
									key: hiringManager._id,
									value: hiringManager.full_name,
								});
							}
						});
					}
				});
				this.orgStructureLevelBusinessPartnersSchemas.forEach(schema => {
					if (
						schema.key ===
						this.jobPostSubmitService.getLevelControlName('orgStructureLevelBusinessPartners', level)
					) {
						selectedUnit?.business_partners?.forEach((businessPartner: Admin) => {
							if (!schema.options?.some((option: Option) => option.key === businessPartner._id)) {
								schema.options?.push({
									id: -1,
									key: businessPartner._id,
									value: businessPartner.full_name,
								});
							}
						});
					}
				});
				this.orgStructureLevelControlLevelApprover
					?.get(this.jobPostSubmitService.getLevelControlName('orgStructureLevelApprovers', level))
					?.setValue(
						(selectedUnit?.approvers?.approvers as Array<User>)?.reduce(
							(acc: any[], approver: any) => [...acc, ...approver.admins.map(({ _id }: Admin) => _id)],
							[],
						),
					);

				this.orgStructureLevelHiringManagers
					?.get(this.jobPostSubmitService.getLevelControlName('orgStructureLevelHiringManagers', level))
					?.setValue((selectedUnit?.hiring_managers as Array<Admin>)?.map((approver: any) => approver._id));
				this.orgStructureLevelBusinessPartners
					?.get(this.jobPostSubmitService.getLevelControlName('orgStructureLevelBusinessPartners', level))
					?.setValue((selectedUnit?.business_partners as Array<Admin>)?.map((partner: any) => partner._id));
			}

			this.orgStructureLevelControlLevelApprover
				?.get(this.jobPostSubmitService.getLevelControlName('orgStructureLevelApprovers', level))
				?.enable();

			this.orgStructureLevelHiringManagers
				?.get(this.jobPostSubmitService.getLevelControlName('orgStructureLevelHiringManagers', level))
				?.enable();
			this.orgStructureLevelBusinessPartners
				?.get(this.jobPostSubmitService.getLevelControlName('orgStructureLevelBusinessPartners', level))
				?.enable();

			if (hiringManagerSchema) {
				this.filteredHiringManagers[level._id] = '';
				this.filteredHiringManagers[level._id] = 'ORG';
				hiringManagerSchema.options = this.convertAdminsToOptions(this.hiringManagersList?.docs || []);
				if (!firstCall) {
					this.assignDefaultHiringManagers(level);
				}
			}

			const businessPartnerSchema = this.orgStructureLevelBusinessPartnersSchemas.find(
				schema =>
					schema.key ===
					this.jobPostSubmitService.getLevelControlName('orgStructureLevelBusinessPartners', level),
			);
			if (businessPartnerSchema) {
				businessPartnerSchema.options = this.convertAdminsToOptions(this.businessPartnersList?.docs || []);
				if (!firstCall) {
					this.assignDefaultBusinessPartners({ level });
				}
			}

			this.jobPostSubmitService.getLevelControlName('orgStructureLevelHiringManagers', level);

			if (this.selectedOrgStructure) {
				// for the next level, only show units that selectedUnit is its parent
				const nextLevelIndex = this.selectedOrgStructure.levels.indexOf(level) + 1;
				const nextLevel = this.selectedOrgStructure.levels[nextLevelIndex];
				if (nextLevel) {
					// get next level schema
					const schema = this.orgStructureLevelSchemas.find(item => {
						return (
							item.key === this.jobPostSubmitService.getLevelControlName('orgStructureLevels', nextLevel)
						);
					});
					if (schema) {
						schema.options?.splice(0, schema.options?.length);
						nextLevel.units.forEach((un, index) => {
							if (un.parent === selectedUnitId) {
								schema.options?.push({
									id: index,
									key: un._id || '',
									value: un.name || '',
								});
							}
						});
					}
				}
			}
			if (!this.jobPostSubmitService.canEditHiringManagers) {
				this.orgStructureLevelsObj[
					level._id
				].hiringManager = this.jobPostSubmitService.getLevelSelectedUnitHiringManagers(
					selectedUnitId,
					level,
					firstCall ? this.jobHiringManagers : undefined,
				);
			}

			if (!this.jobPostSubmitService.canEditApprovers) {
				this.orgStructureLevelsObj[level._id].approver = this.jobPostSubmitService.getLevelSelectedUnitApproves(
					selectedUnitId,
					level,
					firstCall ? this.jobApprovers : undefined,
				);
			}
		}
	}

	convertAdminsToOptions(admins: Admin[]): Option[] {
		if (!admins?.length) {
			return [];
		}
		return populateDropDownItems(admins, 'full_name');
	}

	assignDefaultHiringManagers(level: Level): void {
		const hiringManagerSchema = this.orgStructureLevelHiringManagersSchemas.find(
			schema =>
				schema.key === this.jobPostSubmitService.getLevelControlName('orgStructureLevelHiringManagers', level),
		);
		const selectedUnitId = this.orgStructureLevelControlLevels.get(
			this.jobPostSubmitService.getLevelControlName('orgStructureLevels', level),
		)?.value;
		const selectedUnit = (level.units as Array<Unit>).find(unit => {
			return unit._id === selectedUnitId;
		});
		selectedUnit?.hiring_managers?.forEach((hiringManager: Admin) => {
			if (!hiringManagerSchema.options.some((option: Option) => hiringManager._id === option.key)) {
				hiringManagerSchema.options.push({
					id: hiringManagerSchema.options.length,
					key: hiringManager._id,
					value: hiringManager.full_name,
				});
			}
		});
	}

	assignDefaultBusinessPartners({ level }: { level: Level }): void {
		const businessPartnerSchema = this.orgStructureLevelBusinessPartnersSchemas.find(
			({ key }) =>
				key === this.jobPostSubmitService.getLevelControlName('orgStructureLevelBusinessPartners', level),
		);
		if (!businessPartnerSchema) {
			return;
		}
		const selectedUnitId = this.orgStructureLevelControlLevels.get(
			this.jobPostSubmitService.getLevelControlName('orgStructureLevels', level),
		)?.value;
		const selectedUnit = (level.units as Unit[]).find(({ _id }) => _id === selectedUnitId);
		selectedUnit?.business_partners?.forEach((businessPartner: Admin) => {
			if (!businessPartnerSchema.options.some(({ key }: Option) => businessPartner._id === key)) {
				businessPartnerSchema.options.push({
					id: businessPartnerSchema.options.length,
					key: businessPartner._id,
					value: businessPartner.full_name,
				});
			}
		});
	}

	onOrgStructureLevelUnitRemoved(level: Level, index: number): void {
		this.orgStructureLevelsObj[level._id].hiringManager = '';
		this.orgStructureLevelsObj[level._id].businessPartner = '';
		this.orgStructureLevelsObj[level._id].approver = '';
		// remove the options for the lower levels
		this.orgStructureLevelSchemas.forEach((levelSchema, i) => {
			if (i >= index + 1 && this.selectedOrgStructure) {
				levelSchema.options = [];
				const control = this.orgStructureLevelControlLevels.get(
					this.jobPostSubmitService.getLevelControlName(
						'orgStructureLevels',
						this.selectedOrgStructure.levels[i],
					),
				);
				control?.reset();
				this.resetAndDisableLevelApproversAndHiringManagers(this.selectedOrgStructure.levels[i]);
				this.orgStructureLevelsObj[this.selectedOrgStructure.levels[i]._id].hiringManager = '';
				this.orgStructureLevelsObj[this.selectedOrgStructure.levels[i]._id].businessPartner = '';
				this.orgStructureLevelsObj[this.selectedOrgStructure.levels[i]._id].approver = '';
			}
		});
		this.resetAndDisableLevelApproversAndHiringManagers(level);
	}

	resetAndDisableLevelApproversAndHiringManagers(level: Level): void {
		const levelApprovers = this.orgStructureLevelControlLevelApprover?.get(
			this.jobPostSubmitService.getLevelControlName('orgStructureLevelApprovers', level),
		);
		const levelHiringManagers = this.orgStructureLevelHiringManagers?.get(
			this.jobPostSubmitService.getLevelControlName('orgStructureLevelHiringManagers', level),
		);
		const levelBusinessPartnersControl = this.orgStructureLevelBusinessPartners?.get(
			this.jobPostSubmitService.getLevelControlName('orgStructureLevelBusinessPartners', level),
		);
		this.approversLevels[level._id] = undefined;
		levelApprovers?.reset();
		levelApprovers?.disable();
		levelHiringManagers?.reset();
		levelHiringManagers?.disable();
		levelBusinessPartnersControl?.reset();
		levelBusinessPartnersControl?.disable();
		this.filteredBusinessPartners[level._id] = '';
	}

	get salaryScaleLevelsFormGroup(): FormGroup {
		return this.form.get('salaryScaleLevels') as FormGroup;
	}

	addSalaryScaleLevels({
		salaryScaleLevels,
		selectedUnits,
	}: {
		salaryScaleLevels: SalaryScaleLevel[];
		selectedUnits: SalaryScaleUnit[];
	}): void {
		this.salaryScaleLevelsSchemas = this.salaryRangeService.generateSalaryScaleLevels({
			salaryScaleLevels,
			selectedUnits,
			formGroup: this.form,
			controlName: 'salaryScaleLevels',
		});
	}

	setRecruitersInDropdown(fromTemplate: boolean, isOnOrgStructerDropDownChange = false): void {
		const options = this.convertAdminsToOptions(this.recruitersList?.docs || []);
		if (
			!options.length &&
			(this.isSuperAdmin ||
				this.isSiteEmployer ||
				!this.currentUserService.getUserData().user.admin_org_structures?.length)
		) {
			const params: { name: string; value: string }[] = [{ name: 'status', value: 'active' }];

			if (this.selectedOrgStructure?._id) {
				params.push({
					name: 'org_structures',
					value: this.selectedOrgStructure._id,
				});
			}

			this.usersService
				.getAdminWithRole(FIXED_ROLES_KEYS.RECRUITER, params)
				.subscribe((allRecruitres: AdminsList) => {
					this.prepareRecruitersInput(
						this.convertAdminsToOptions(allRecruitres.docs),
						fromTemplate,
						isOnOrgStructerDropDownChange,
					);
				});
		} else {
			this.prepareRecruitersInput(options, fromTemplate, isOnOrgStructerDropDownChange);
		}
	}

	/**
	 * Prepares the recruiters input
	 */
	prepareRecruitersInput(options: Option[], fromTemplate: boolean, isOnOrgStructerDropDownChange = false): void {
		const currentOption: Option[] = [];
		if (!isOnOrgStructerDropDownChange) {
			if (fromTemplate) {
				this.jobRecruiters.forEach((admin: Admin) => {
					currentOption.push({
						id: 0,
						key: admin._id,
						value: admin.full_name,
					});
				});
			} else {
				this.formInitialValue?.recruitersItem?.forEach((recruiterItem: User, index: number) => {
					const exists = options?.some(recruiter => recruiter.key === recruiterItem._id);
					if (!exists) {
						currentOption.push({
							id: options.length + index,
							key: recruiterItem._id,
							value: recruiterItem.full_name || '',
						});
					}
				});
			}
		}
		this.recruiters = new Dropdown({
			key: 'recruiters',
			label: '',
			placeholder: 'others.select',
			config: {
				hideTopLabel: true,
				multiple: true,
				inputClasses: 'mb-3',
				labelSize: 'fs-15',
				isSearchable: true,
				currentOption,
			},
			validation: { required: this.isRecruiterDropdownRequired },
			options,
		});
		this.form.addControl('recruiters', this.inputsGenerator.generateFormControl(this.recruiters));
		const recruiters = isOnOrgStructerDropDownChange
			? undefined
			: (fromTemplate
					? this.jobRecruiters?.map((admin: Admin) => admin._id)
					: this.formInitialValue?.recruiters) || [];

		this.ref.detectChanges();
		this.form.patchValue({
			recruiters,
		});
	}

	loadCountries(page: number, keepOldValues: boolean, fieldName: string, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.countries,
				{ name: term, page },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				response.docs.forEach(country => {
					if (country.is_other) {
						this.otherId = country._id;
					}
				});

				if (fieldName === 'countryOfTheJob') {
					this.countryOfTheJobJInfo = { countryOfTheJobList: response, term: term || '' };
				} else if (fieldName === 'nationalities') {
					this.nationalitiesInfo = { nationalitiesList: response, term: term || '' };
				} else {
					// country
					this.countryInfo = { countryList: response, term: term || '' };
				}
				this.populateDropdownValues(response, fieldName, keepOldValues);
			});
	}

	loadCountryCities(page: number, keepOldValues: boolean, term?: string): void {
		const userCity: City | undefined = this.websiteSettings?.default_values?.job_post_city;
		if (this.selectedCountry) {
			this.countriesAndCitiesService
				.getCitiesList(this.selectedCountry, { name: term || '', page }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
				.subscribe(response => {
					if (userCity && userCity.country === this.selectedCountry) {
						const userCityExist = response.docs.some((city: { _id: string }) => city._id === userCity?._id);
						if (!userCityExist) {
							response.docs.unshift({
								...userCity,
							});
						}
					}
					this.cityOfTheJobInfo = { cityOfTheJobList: response, term: term || '' };
					this.populateDropdownValues(response, 'cityOfTheJob', keepOldValues);
					this.checkIfCountryValueIsOther();
				});
		} else {
			this.populateDropdownValues({ docs: [] }, 'cityOfTheJob');
		}
	}
	loadSectors(page: number, keepOldValues: boolean, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.sectors,
				{ name: term, page },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				this.sectorsInfo = { sectorList: response, term: term || '' };
				this.populateDropdownValues(response, 'sector', keepOldValues);
			});
	}
	loadFunctionalArea(page: number, keepOldValues: boolean, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.functionalAreas,
				{ name: term, page },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				this.functionalAreaInfo = { functionalAreaList: response, term: term || '' };
				this.populateDropdownValues(response, 'functionalArea', keepOldValues);
			});
	}
	loadExperienceLevels(page: number, keepOldValues: boolean, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.experienceLevels,
				{ name: term, page, sort: 'order:asc' },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				this.experienceLevelInfo = { experienceLevelList: response, term: term || '' };
				this.populateDropdownValues(response, 'experienceLevel', keepOldValues);
			});
	}
	loadSkills(page: number, keepOldValues: boolean, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.skills,
				{ name: term, page, sort: term ? '_score:desc' : '' },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				this.skillsInfo = { skillsList: response as any, term: term || '' };
				this.populateDropdownValues(response, 'skills', keepOldValues);
			});
	}
	loadGender(page: number, keepOldValues: boolean, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.genders,
				{ name: term, page },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				this.genderInfo = { genderList: response, term: term || '' };
				this.populateDropdownValues(response, 'gender', keepOldValues);
			});
	}
	loadLanguages(page: number, keepOldValues: boolean, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.languages,
				{ name: term, page },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				this.languagesInfo = { languageList: response, term: term || '' };
				this.populateDropdownValues(response, 'languagesKnown', keepOldValues);
			});
	}
	loadVisaStatus(page: number, keepOldValues: boolean, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.visaStatuses,
				{ name: term, page },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				this.visaInfo = { visaList: response, term: term || '' };
				response.docs.forEach(visaStatus => {
					if (['Citizen', 'مواطن'].includes(visaStatus.job_post)) {
						this.citizenResidencyStatusId = visaStatus._id;
					}
				});
				if (
					this.websiteSettings?.default_values?.job_post_nationality?._id ===
						this.websiteSettings?.default_values?.job_post_country_of_residence?._id &&
					!this.websiteSettings?.default_values?.job_post_visa_status?._id &&
					this.citizenResidencyStatusId
				) {
					this.form.get('visaStatus')?.patchValue(this.citizenResidencyStatusId);
				}

				this.populateDropdownValues(response, 'visaStatus', keepOldValues);
			});
	}
	loadMartialStatuses(page: number, keepOldValues: boolean, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.maritalStatuses,
				{ name: term, page },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				this.maritalStatusInfo = { maritalStatusList: response, term: term || '' };
				this.populateDropdownValues(response, 'maritalStatus', keepOldValues);
			});
	}
	loadJobTypes(page: number, keepOldValues: boolean, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.jobTypes,
				{ name: term, page },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				// To control hide and show the contract period field (shown just on contract job type selected)
				const contractPeriodIndex = this.extraDetailsFields.findIndex(field => field.key === 'contractPeriod');
				if (!isNotNullable(this.contratJobTypeId)) {
					this.contratJobTypeId = this.jobPostSubmitService.getContractJobTypeId({ docs: response?.docs });
				}
				if (isNotNullable(this.contratJobTypeId) && term === this.contratJobTypeId) {
					this.extraDetailsFields[contractPeriodIndex].isHidden = false;
				} else {
					const jobTypeId = this.form.get('jobType')?.value;
					this.extraDetailsFields[contractPeriodIndex].isHidden = jobTypeId !== this.contratJobTypeId;
				}
				this.jobTypeInfo = { jobTypeList: response, term: term || '' };
				this.populateDropdownValues(response, 'jobType', keepOldValues);
			});
	}

	JobTypesChanged({ value }: { value: string }): void {
		// To control hide and show the contract period field (shown just on contract job type selected)
		const contractPeriodIndex = this.extraDetailsFields.findIndex(field => field.key === 'contractPeriod');
		this.extraDetailsFields[contractPeriodIndex].isHidden = value !== this.contratJobTypeId;
	}

	loadContractPeriods(page: number, keepOldValues: boolean, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.contract_periods,
				{ name: term, page },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				this.contractPeriodsInfo = { contractPeriodList: response, term: term || '' };
				this.populateDropdownValues(response, 'contractPeriod', keepOldValues);
			});
	}
	loadMinimumEducation(page: number, keepOldValues: boolean, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.educationLevels,
				{ name: term, page, sort: 'order:asc' },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				this.minEducationInfo = { minEducationList: response, term: term || '' };
				this.populateDropdownValues(response, 'minimumEducation', keepOldValues);
			});
	}

	loadBenefits(term: string = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.benefits,
				{
					name: term,
					limit: UNLIMITED_LIST_LIMIT,
				},
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				this.benefitsList = response;
				const benefitsControls: {
					[key: string]: FormControl;
				} = {};
				response.docs.forEach((benefit, index) => {
					this.benefitsCheckBoxes.push(
						new Checkbox({
							key: benefit._id,
							label: `${benefit.job_post}`,
							value: false,
							config: {
								hideTopLabel: true,
								isCard: true,
								withImage: true,
								image: benefit.icon,
								classes: 'benefit-box',
								labelClasses: 'd-inline-block fs-14 label mt-1 mx-1 text-truncate mw-100',
							},
						}),
					);
					benefitsControls[benefit._id] = this.inputsGeneratorService.generateFormControl(
						this.benefitsCheckBoxes[index],
					);
					if (
						this.formInitialValue?.benefitsFormGroup &&
						this.formInitialValue?.benefitsFormGroup?.[benefit._id]
					) {
						benefitsControls[benefit._id].setValue(this.formInitialValue?.benefitsFormGroup[benefit._id]);
					}
				});
				this.form.addControl(
					'benefitsFormGroup',
					this.formBuilder.group(benefitsControls, {
						validators: [],
					}),
				);
			});
	}

	loadContractTypes(page: number, keepOldValues: boolean, term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.contract_types,
				{ name: term, page },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				this.contractTypesInfo = { contractTypeList: response as any, term: term || '' };
				this.populateDropdownValues(response, 'contract_type', keepOldValues);
			});
	}

	loadInviewsJobs(event?: any): void {
		let inviewsJobsOptions: DynamicOption[];
		this.inviewsService.getTargetedProfiles({ name: event?.data?.term || '' }).subscribe(inviewsJobs => {
			inviewsJobsOptions = inviewsJobs.docs.map(job => {
				return {
					_id: job._id,
					option: job.name,
					details: job,
				};
			});
			if (event) {
				const inviewsDropdown = this.inviewsDropdowns.find(dropdown => {
					return dropdown.key === event.input.key;
				});
				if (inviewsDropdown) {
					inviewsDropdown.options = inviewsJobsOptions;
				}
			} else {
				this.inviewsOptions = inviewsJobsOptions;
			}
			// `true` when loading the full list so each dropdown.options tracks `inviewsOptions` (fixes stale refs).
			// `false` when searching so one field keeps narrowed results.
			this.initializeInviewsData(!event);
		});
	}

	initializeInviewsData(initializeOptions = true): void {
		if (initializeOptions) {
			this.inviewsDropdowns?.forEach(dropdown => {
				dropdown.options = this.inviewsOptions;
			});
		}
		this.inviewsDropdowns?.forEach((dropdown, index) => {
			const currentValue = this.selectedInviewsData?.[dropdown.key] as InviewsTargetedProfileGetModel;
			if (currentValue) {
				const isOptionExist = dropdown.options?.some((option: DynamicOption) => {
					return option._id === currentValue._id;
				});
				if (!isOptionExist) {
					dropdown.options?.unshift({
						_id: currentValue._id,
						option: currentValue.name,
						details: currentValue,
					});
				}
				this.modifyInviewsJobsOption(currentValue._id, true);
				if (this.inviewsLanguageDropdowns?.[index]?.validations) {
					this.inviewsLanguageDropdowns[index].validations = { exists: true };
				}
			}
		});
		// Do not pass `true` here: that would replace options after `unshift` and drop missing saved profiles.
		this.refreshInviewsDropdownsOptions(false);
	}

	inviewsDropdownChanged(event: { event: { id: string }; input: DynamicInput }, clear = false): void {
		const restoredOption = (this.selectedInviewsData?.[`${event?.input?.key}`] as InviewsTargetedProfileGetModel)
			?._id;
		const inviewsLanguageKey = event.input.key.replace('inviews_target_profile', 'inviews_language');
		const selectedTargetedProfile = event.event.id;
		const inviewsLanguage = this.inviewsLanguageDropdowns.find(input => {
			return input.key === inviewsLanguageKey;
		}) as DynamicInput;
		if (restoredOption) {
			this.modifyInviewsJobsOption(restoredOption, false);
		}
		if (clear) {
			this.form.get(inviewsLanguageKey)?.patchValue(undefined);
			this.form.get(inviewsLanguageKey)?.clearValidators();
			inviewsLanguage.validations = { exists: false };
			this.form.get(event.input.key)?.patchValue(undefined);
			delete this.selectedInviewsData[event?.input?.key];
			delete this.selectedInviewsData[inviewsLanguageKey];
		} else {
			this.selectedInviewsData[event?.input?.key] = event.input?.options?.find(
				option => option._id === selectedTargetedProfile,
			)?.details;
			this.form.get(inviewsLanguageKey)?.setValidators(Validators.required);
			inviewsLanguage.validations = { exists: true };
			this.modifyInviewsJobsOption(selectedTargetedProfile, true);
		}
		const selectedTargetedProfileKey = ((this.selectedInviewsData?.[
			event?.input?.key
		] as InviewsTargetedProfileGetModel)?.target_profile_type as InviewsType)?.key;

		if (inviewsLanguage) {
			this.updateInviewsLanguageDropdowns([inviewsLanguage.key]);
		}

		if (selectedTargetedProfileKey === AI_TECHNICAL_INTERVIEW) {
			const inviewsLanguageValue = this.form.value?.[inviewsLanguageKey];
			this.inviewsLanguageDropdownChanged({ inputKey: inviewsLanguageKey, value: inviewsLanguageValue });
		}
		this.form.get(inviewsLanguageKey)?.updateValueAndValidity();
		this.refreshInviewsDropdownsOptions(false);
	}

	inviewsInterviewDropdownChanged({ value }: { value: string }): void {
		this.selectedInviewsData.inviews_interview = value;
	}

	get benefitsFormGroup(): FormGroup {
		return this.form.controls.benefitsFormGroup as FormGroup;
	}

	private isPaidApplyEnabled(): boolean {
		return !!this.websiteSettings?.enable_paid_job_applications;
	}

	registerPaidApplyFormGroup(): void {
		if (!this.isFullDetails || !this.isPaidApplyEnabled() || this.form.controls.paid_apply) {
			return;
		}
		this.form.addControl('paid_apply', this.formBuilder.group({}));
		this.patchPaidApplyGroupFromFormInitialValue();
	}

	getPaidApplyGroup(): FormGroup {
		return this.form.get('paid_apply') as FormGroup;
	}

	private patchPaidApplyGroupFromFormInitialValue(): void {
		const paidApplyGroup = this.getPaidApplyGroup();
		const paidApplyValue = this.formInitialValue?.paid_apply;
		if (!paidApplyGroup?.get('enabled') || !paidApplyValue) {
			return;
		}
		paidApplyGroup.patchValue(
			{
				enabled: !!paidApplyValue.enabled,
				amount: paidApplyValue.amount,
				currency: paidApplyValue.currency,
			},
			{ emitEvent: false },
		);
	}

	private setPaidApplyCurrencyOptionsFromDocs({ docs }: { docs: any[] }): void {
		if (!this.isPaidApplyEnabled()) {
			return;
		}
		const mapped = (docs || []).map((c: { _id: string; name?: string }) => ({
			_id: c._id,
			option: c.name || '',
		}));
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		const defaultCurrency = websiteSettings.default_currency_obj;
		let options = mapped;
		if (defaultCurrency?._id && !mapped.some(o => o._id === defaultCurrency._id)) {
			options = [{ _id: defaultCurrency._id, option: defaultCurrency.name || '' }, ...mapped];
		}
		this.paidApplyCurrencySchema = {
			...this.paidApplyCurrencySchema,
			options,
		};
		this.ref.detectChanges();
	}

	private assignDefaultPaidApplyCurrencyIfEmpty({ websiteSettings }: { websiteSettings: WebsiteSettings }): void {
		const defaultCurrency = websiteSettings.default_currency_obj;
		if (!defaultCurrency?._id) {
			return;
		}
		const paidGroup = this.getPaidApplyGroup();
		console.log('paidGroup', paidGroup);
		const currentCurrencyValue = paidGroup?.get('currency')?.value;
		console.log('currentCurrencyValue', currentCurrencyValue);
		if (!paidGroup?.get('currency') || isNotNullable(currentCurrencyValue)) {
			return;
		}
		console.log('defaultCurrency._id', defaultCurrency);
		paidGroup.patchValue({ currency: defaultCurrency._id }, { emitEvent: false });
	}

	populateDropdownValues(response: any, fieldName: string, keepOldValues?: boolean): void {
		const field = this.getFieldByName(fieldName, this.extraDetailsFields);
		if (field && field.options) {
			if (keepOldValues) {
				response.docs.forEach((fieldObject: any, index: number) => {
					field.options?.push({
						id: index,
						key: fieldObject._id,
						value: fieldObject.job_post || fieldObject.name,
					});
				});
			} else {
				// i have to use splice to maintain options array reference
				field?.options?.splice(
					0,
					field.options?.length || 0,
					...(response?.docs?.map((fieldObject: any, index: number) => {
						return {
							id: index,
							key: fieldObject._id,
							value: fieldObject.job_post || fieldObject.name,
						};
					}) || []),
				);
			}

			this.checkIfOptionsContainItem(field.options || [], fieldName);
		}
	}

	/**
	 * This function will go through the list of fields (recursively)
	 * and get the field by its name
	 * If no matchings were found undefined will be returned
	 *
	 * @param fieldName Field name
	 * @param fields list of fields
	 * @returns Field if found, undefined if no field was found
	 */
	getFieldByName(fieldName: string, fields: JobPostField[]): JobPostField | undefined {
		for (const field of fields) {
			if (field.key === fieldName) {
				return field;
			}
			if (field.children?.length) {
				const childField = this.getFieldByName(fieldName, field.children);
				if (childField) {
					return childField;
				}
			}
		}

		return undefined;
	}

	// here we need to check if the form field has value, and make sure the item is exist on options, else we need to add it
	checkIfOptionsContainItem(options: any[], fieldName: string): void {
		const fieldValue = this.form.getRawValue()?.[fieldName] as string | string[];
		if (fieldValue && this.formInitialValue && this.formInitialValue[fieldName + 'Item']) {
			if (Array.isArray(fieldValue)) {
				fieldValue.forEach((value, index) => {
					if (!options.find(item => value === item.key)) {
						const fieldObject = this.formInitialValue?.[fieldName + 'Item']?.[index];
						const { job_post, name } = fieldObject?.translations?.[this.language] || fieldObject || {};
						options.push({
							id: options.length,
							key: fieldObject?._id,
							value: job_post || name,
						});
					}
				});
			} else {
				if (!options.find(item => fieldValue === item.key)) {
					options.splice(
						options.length,
						0,
						...[this.formInitialValue[fieldName + 'Item']]
							.filter((fieldObject: any) => fieldObject._id !== ALL_OPTIONS_ID)
							.map(({ _id, translations, job_post, name }, index: number) => {
								const { job_post: jobPostTranslated, name: nameTranslated } =
									translations?.[this.language] || {};
								return {
									id: index,
									key: _id,
									value: jobPostTranslated || nameTranslated || job_post || name,
								};
							}),
					);
				}
			}
		}
	}

	dropdownChanged(event: any, field: JobPostField): void {
		if (field.key === 'countryOfTheJob') {
			this.checkIfCountryValueIsOther();
		}
		if (typeof field.dropdownChanged === 'function') {
			field.dropdownChanged(event);
		}
		if (field.key === 'country' || field.key === 'nationalities') {
			const formData = this.form.getRawValue();
			if (
				formData.nationalities.length === 1 &&
				formData.country === formData.nationalities[0] &&
				((field.key === 'country' && event.id !== this.otherId) ||
					(field.key === 'nationalities' && event.id[0] !== this.otherId))
			) {
				this.form.get('visaStatus')?.patchValue(this.citizenResidencyStatusId);
			} else {
				if (formData.visaStatus === this.citizenResidencyStatusId) {
					this.form.get('visaStatus')?.reset();
				}
			}
		}
	}

	dropDownSearch(event: any, field: JobPostField): void {
		if (typeof field.dropDownSearch === 'function') {
			field.dropDownSearch(event, field);
		}
	}

	setJobRequestEndDateValidators(enabled: boolean): void {
		if (enabled) {
			this.form.controls.jobRequestStartDate?.setValidators(Validators.required);
			this.form.controls.jobRequestStartDate?.updateValueAndValidity();
			this.form.controls.jobRequestEndDate?.setValidators([Validators.required]);
			const minDate = fromNgbDateToDate(
				this.form.controls.jobRequestStartDate.value || generateDateObject(new Date(), true),
			);
			minDate.setDate(minDate.getDate() + 1);
			this.changeValidationMinOnSchema(this.jobRequestEndDateSchema, minDate);
			this.form.controls.jobRequestEndDate?.markAsTouched();
			this.form.controls.jobRequestEndDate?.updateValueAndValidity();
		} else {
			this.form.controls.jobRequestStartDate?.clearValidators();
			this.form.controls.jobRequestStartDate?.updateValueAndValidity();
			this.form.controls.jobRequestEndDate?.clearValidators();
			this.form.controls.jobRequestEndDate?.updateValueAndValidity();
		}
	}
	checkboxUpdated(event: any, field: JobPostField): void {
		if (field?.key === 'isJobRequestLimited') {
			this.isJobRequestLimited.value = event.control.value;
			this.setJobRequestEndDateValidators(event.control.value);
		} else if (field?.groupLabel === 'joining_date') {
			const joiningDateIndex = this.extraDetailsFields.findIndex(extraDetailsField => {
				return extraDetailsField.groupLabel === 'joining_date';
			});
			if (event.control.value) {
				field.children = [{ classes: 'col-md-5', key: 'immediately' }];
				this.extraDetailsFields.splice(joiningDateIndex, 1, { ...field });
				field.disabled = true;
				this.form.controls.joiningDate.disable();
			} else {
				field.children = [
					{
						classes: 'col-md-6',
						key: 'joiningDate',
						placeHolder: 'joining_date',
						validation: { min: this.form.get('jobStartDate')?.value },
					},
					{ classes: 'col-md-5 p-0 mt-2', key: 'immediately' },
				];
				this.extraDetailsFields.splice(joiningDateIndex, 1, { ...field });
				field.disabled = false;
				this.form.controls.joiningDate.enable();
			}
		}
	}

	dropdownScrolledToEnd(field: JobPostField): void {
		if (typeof field.dropdownScrolledToEnd === 'function') {
			field.dropdownScrolledToEnd(field);
		}
	}

	dropdownScrolled({ scrollContainer }: any, field: JobPostField): void {
		if (isScrolledNearEndBy(scrollContainer, field.lastScroll || 0)) {
			this.dropdownScrolledToEnd(field);
		}
	}

	textBoxUpdated(event: any): void {
		const inputObj = event.input || event.event.input;
		const value = event.control ? event.control.value : event.event.control.value;
		if (inputObj.key === 'yearsOfExperienceFrom') {
			this.jobPostSubmitService.validateFromToFields(
				'yearsOfExperienceTo',
				Number(value) + 1,
				event.schema as InputBase[],
			);
		} else if (inputObj.key === 'yearsOfExperienceTo') {
			this.jobPostSubmitService.validateFromToFields(
				'yearsOfExperienceTo',
				Number(this.form.value.yearsOfExperienceFrom) + 1,
				event.schema as InputBase[],
			);
		} else if (inputObj.key === 'expectedMonthlySalaryTo') {
			this.runSalaryFromToValidation(event);
		} else if (inputObj.key === 'expectedMonthlySalaryFrom') {
			this.runSalaryFromToValidation(event);
		}
	}

	runSalaryFromToValidation(event: any): void {
		const salaryFrom = Number(this.form.value.expectedMonthlySalaryFrom);
		if (salaryFrom) {
			this.jobPostSubmitService.validateFromToFields(
				'expectedMonthlySalaryTo',
				salaryFrom,
				event.schema as InputBase[],
			);
		}
	}

	dateFromUpdated(): void {
		this.setJobRequestEndDateValidators(true);
	}

	dateUpdated(event: any, field: JobPostField): void {
		if (field.key === 'jobStartDate') {
			const minDate = fromNgbDateToDate(event.date);
			this.changeValidationMinOnSchema(this.jobJoiningDateSchema, minDate);
			minDate.setDate(minDate.getDate() + 1);
			if (this.jobExpiryDateSchema && this.jobExpiryDateSchema.validation) {
				minDate > new Date()
					? this.changeValidationMinOnSchema(this.jobExpiryDateSchema, minDate)
					: this.changeValidationMinOnSchema(this.jobExpiryDateSchema, new Date(this.dayOfTommorow));
			}
		} else if (field.key === 'jobExpiryDate') {
			const expiryDateValue = fromNgbDateToDate(event.date);
			if (
				expiryDateValue <= fromNgbDateToDate(this.form.get('jobStartDate')?.value) &&
				this.jobExpiryDateSchema &&
				this.jobExpiryDateSchema.validation
			) {
				const minDate = fromNgbDateToDate(this.form.get('jobStartDate')?.value);
				minDate.setDate(minDate.getDate() + 1);
				this.jobExpiryDateSchema.validation.min = {
					day: minDate.getDate(),
					month: minDate.getMonth() + 1,
					year: minDate.getFullYear(),
				};
			}
		}
		this.formatConvertToPublicDate();
	}

	internalHiringTypeChanged(): void {
		const hiringProgramValue = this.form.getRawValue()?.internalHiring;
		if (hiringProgramValue !== 'yes' && !this.jobPost) {
			this.formInitialValue = {
				...this.formInitialValue,
				convertToBePublicDate: null,
				hiring_program: undefined,
			};
			this.form.patchValue({
				...this.formInitialValue,
			});
		}
		if (this.websiteSettings) {
			this.form.patchValue({ hiring_program: undefined });
			this.loadHiringPrograms();
		}
	}

	hiringProgramChanged({ value }: { value: string }): void {
		const currentHiringProgram = this.hiringProgramsList.find(({ _id }) => _id === value);
		const stageTemplateId = currentHiringProgram?.stage_template;
		const canChangeStageTemplate = (!this.numberOfApplications || this.isCopy) && this.canEditOnPublish;
		if (canChangeStageTemplate && stageTemplateId) {
			this.stageTemplateId = stageTemplateId;
			this.form.patchValue({ stage_template: this.stageTemplateId });
			this.stageTemplateRetrigger = Math.random();
		}
	}

	formatConvertToPublicDate(): void {
		const startDate = this.form.get('jobStartDate')?.value;
		const endDate = this.form.get('jobExpiryDate')?.value;

		if (
			this.form?.controls?.convertToBePublicDate &&
			this.checkIfDateIsBiggerThanOtherInOneDay(yearMonthDay(startDate), yearMonthDay(endDate))
		) {
			this.form?.controls?.convertToBePublicDate.patchValue(null);
		}

		let maxDate = new Date();
		const minDate = fromNgbDateToDate(startDate || new Date());
		minDate.setDate(minDate.getDate() + 2);
		if (endDate) {
			maxDate = fromNgbDateToDate(endDate);
			maxDate.setDate(maxDate.getDate());
		}

		if (this.convertToBePublicDate) {
			this.convertToBePublicDate = {
				...this.convertToBePublicDate,
				validations: {
					min: generateDateObject(minDate),
					...(isNotNullable(endDate) && { max: generateDateObject(maxDate) }),
				},
				...(isNotNullable(startDate) &&
					isNotNullable(endDate) && {
						config: {
							...this.convertToBePublicDate?.config,
							isReadOnly: this.checkIfDateIsBiggerThanOtherInOneDay(
								yearMonthDay(startDate),
								yearMonthDay(endDate),
							),
						},
					}),
			};
		}
	}

	checkIfDateIsBiggerThanOtherInOneDay(dateA: string, dateB: string): boolean {
		const date1 = new Date(dateA);
		const date2 = new Date(dateB);

		const oneDayInMs = 24 * 60 * 60 * 1000; // number of milliseconds in one day

		return date2.getTime() - date1.getTime() === oneDayInMs;
	}

	jobExpiryDateSchemaCreated(event: any): void {
		this.jobExpiryDateSchema = event;
	}

	jobRequestEndDateSchemaCreated(event: any): void {
		this.jobRequestEndDateSchema = event;
	}

	jobJoiningDateSchemaCreated(event: any): void {
		this.jobJoiningDateSchema = event;
	}

	get jobDescription(): AbstractControl {
		return this.form.controls.jobDescription;
	}

	get jobRequirements(): AbstractControl {
		return this.form.controls.jobRequirements;
	}

	getStages(): void {
		this.jobPostSubmitService.getStages().subscribe(data => {
			this.stageList = data;
			data.forEach(stage => {
				if (stage.fixed) {
					this.fixedStages.push(stage._id);
				}
			});
		});
	}

	approversDropdownSearch(event: SearchEvent): void {
		this.usersService
			.getUsersList({ status: 'active', name: event.data?.term || '' })
			.subscribe((adminsList: AdminsList) => {
				event.input.options = this.convertAdminsToOptions(adminsList?.docs || []);
			});
	}

	recruitersDropdownSearch(event: SearchEvent): void {
		const params = [
			{
				name: 'status',
				value: 'active',
			},
			{ name: 'name', value: event.data?.term || '' },
		];
		if (this.filterByOrg && this.selectedOrgStructure?._id) {
			params.push({
				name: 'org_structures',
				value: this.selectedOrgStructure?._id || '',
			});
		}
		this.usersService.getAdminWithRole(FIXED_ROLES_KEYS.RECRUITER, params).subscribe((adminsList: AdminsList) => {
			event.input.options = this.convertAdminsToOptions(adminsList?.docs || []);
		});
	}

	hiringManagersDropdownSearch(event: SearchEvent, level: Level): void {
		if (this.filteredHiringManagers[level._id]) {
			const params = [
				{
					name: 'status',
					value: 'active',
				},
				{ name: 'name', value: event.data?.term || '' },
				{ name: 'limit', value: '4000' },
			];
			if (
				this.filteredHiringManagers[level._id] !== 'ALL' &&
				(this.websiteSettings?.filter_by_org || this.websiteSettings.multi_employer_enabled
					? !this.isSiteEmployer
					: !this.isSuperAdmin)
			) {
				params.push({
					name: 'org_structures',
					value: this.selectedOrgStructure?._id || '',
				});
			}
			this.usersService
				.getAdminWithRole(FIXED_ROLES_KEYS.HIRING_MANAGER, params)
				.subscribe((adminsList: AdminsList) => {
					event.input.options = this.convertAdminsToOptions(adminsList?.docs || []);
				});
		}
	}

	businessPartnersDropdownSearch(event: SearchEvent, level: Level): void {
		if (this.filteredBusinessPartners[level._id]) {
			const params = [
				{
					name: 'status',
					value: 'active',
				},
				{ name: 'name', value: event.data?.term || '' },
				{ name: 'limit', value: '4000' },
			];
			if (this.selectedOrgStructure?._id) {
				params.push({
					name: 'org_structures',
					value: this.selectedOrgStructure._id,
				});
			}
			this.usersService
				.getAdminWithRole(FIXED_ROLES_KEYS.BUSINESS_PARTNER, params)
				.subscribe(({ docs }: AdminsList) => {
					event.input.options = this.convertAdminsToOptions(docs || []);
				});
		}
	}

	orgStructureSearch(event: SearchEvent): void {
		this.orgStructureService
			.getCurrentUserOrgStructures({ search: event?.data?.term || '' })
			.subscribe((orgStructureList: OrgStructureDocs) => {
				this.orgStructureList = orgStructureList.docs;
				this.updateOrgStructureList.emit(orgStructureList.docs);
				event.input.options = orgStructureList.docs.map((orgStructure: OrgStructure, index: number) => {
					return {
						id: index,
						key: orgStructure._id,
						value: this.getFieldTranslation.transform(orgStructure),
					};
				});
			});
	}
	changeValidationMinOnSchema(schema: InputBase | undefined, date: Date): void {
		if (schema && schema.validation) {
			schema.validation.min = {
				day: date.getDate(),
				month: date.getMonth() + 1,
				year: date.getFullYear(),
			};
		}
	}

	canShowCriteria(dependentFormKey: string): boolean {
		const fieldValue =
			this.form.get(dependentFormKey)?.value ||
			this.form.get(dependentFormKey + 'From')?.value ||
			this.form.get(dependentFormKey + 'To')?.value;
		if (Array.isArray(fieldValue) && !fieldValue.length) {
			return false;
		}
		return dependentFormKey && fieldValue;
	}

	targetedOrgStructureSearch($event: SearchEvent): void {
		this.orgStructureService
			.getAll({ name: $event?.data?.term || '' })
			.subscribe((orgStructures: OrgStructureDocs) => {
				$event.input.options = orgStructures?.docs.map((orgStructure: OrgStructure, index: number) => {
					return {
						id: index,
						key: orgStructure._id,
						value: this.getFieldTranslation.transform(orgStructure),
					};
				});
			});
	}

	loadTargetedOrgStructures(): void {
		this.orgStructureService.getAll().subscribe((orgStructures: OrgStructureDocs) => {
			this.targetedOrgStructures = {
				...this.targetedOrgStructures,
				options: orgStructures.docs
					?.filter((org: OrgStructure) => !org.deleted)
					.map(orgStructure => {
						return {
							_id: orgStructure._id,
							option: this.getFieldTranslation.transform(orgStructure),
						};
					}),
			};
		});
	}

	targetedOrgStructureClear($event: { event: { input: InputBase } }): void {
		this.targetedOrgStructureSearch({ data: { term: '' }, input: $event.event.input });
	}

	checkIfCountryValueIsOther(): void {
		if (this.form?.controls?.countryOfTheJob?.value === this.otherId) {
			this.changeCityValidation(false);
		} else {
			this.changeCityValidation(true);
		}
	}
	changeCityValidation(required: boolean): void {
		this.extraDetailsFields.forEach((field, index) => {
			if (field.key === 'cityOfTheJob' && !required) {
				this.form.removeControl('cityOfTheJob');
				field = { ...field, validation: {} };
			} else if (field.key === 'cityOfTheJob' && required) {
				if (field?.validation?.required) {
					return;
				} else {
					field = { ...field, validation: { required: true } };
				}
			}
			this.extraDetailsFields[index] = field;
			this.changeDetectorRef.detectChanges();
		});
	}

	deleteStageTemplate(): void {
		delete this.formInitialValue?.stage_template;
		delete this.formInitialValue?.stages;
	}

	benefitCheckboxUpdated({ input }: { input: InputBase }) {
		this.benefitsFormGroup.patchValue({ [input.key]: !this.benefitsFormGroup.getRawValue()[input.key] });
	}

	addFormControlToFormGroup({ name, schema, key }: { name: string; schema?: InputBase<any>; key: string }): void {
		if (this.visibilityFormStatus?.[key]) {
			this.form.addControl(name, schema ? this.inputsGenerator.generateFormControl(schema) : new FormControl(''));
		}
	}

	createVisibilityCheckboxField({
		fieldKey,
		defaultValue = true,
	}: {
		fieldKey: string;
		defaultValue?: boolean;
	}): Checkbox {
		return new Checkbox({
			key: fieldKey,
			label: 'man_power_plan.visibility',
			value: defaultValue,
			config: {
				hideTopLabel: true,
				isSwitch: true,
				switchSize: 'sm',
			},
		});
	}

	integrationDisableSettingsFieldsKeyMap: Record<string, string | string[]> = {
		joining_date: 'joiningDate',
		yearsOfExperience: ['yearsOfExperienceFrom', 'yearsOfExperienceTo'],
		monthly_salary_range: ['expectedMonthlySalaryFrom', 'expectedMonthlySalaryTo'],
		number_of_vacancies: 'numberOfVacancies',
		org_structure: 'orgStructure',
		languages_known: 'languagesKnown',
		application_stages: 'stages',
		internal_hiring: 'internalHiring',
		salary_scale_units: 'salaryScaleLevels',
		criteriaAgeGroup: 'age_group',
		benefits_section: 'benefitsFormGroup',
	};

	applyDisabledFieldsStatus(): void {
		const jobPostFromIntegration = this.jobPost?.extra_details?.from_integration;
		if (this.isCopy || !jobPostFromIntegration) {
			return;
		}

		Object.keys(this.jobPostTechnicalSettingsDisabledFields).forEach(fieldKey => {
			// special handling for inviews
			// special handling for selection criteria
			const specificSectionsFieldsKeys: Record<string, string> = {
				inviews: 'inviews',
				selection_criteria: 'criteria',
			};
			if (specificSectionsFieldsKeys[fieldKey] && this.jobPostTechnicalSettingsDisabledFields[fieldKey]) {
				this.disableFormControlsByPrefix({ prefix: specificSectionsFieldsKeys[fieldKey] });
			}

			const settingsDisableMappedKeys = this.integrationDisableSettingsFieldsKeyMap[fieldKey];

			// if fieldKey not in map, fallback to original key
			const controlKeys = Array.isArray(settingsDisableMappedKeys)
				? settingsDisableMappedKeys
				: settingsDisableMappedKeys
				? [settingsDisableMappedKeys]
				: [fieldKey];

			controlKeys.forEach(key => {
				const control = this.form.get(key);

				if (!control) {
					return;
				}

				const shouldDisable =
					this.jobPostTechnicalSettingsDisabledFields[fieldKey] && !isEmptyValue({ value: control.value });

				if (!shouldDisable) {
					return;
				}

				if (this.disabledSectionFromIntegrationAndTechnicalSettings.hasOwnProperty(fieldKey)) {
					this.disabledSectionFromIntegrationAndTechnicalSettings[fieldKey] = true;
				}

				if (shouldDisable) {
					if (key === 'joiningDate') {
						this.form.get('immediately')?.disable({ emitEvent: false });
					}
					if (key === 'stages') {
						this.form.get('stage_template')?.disable({ emitEvent: false });
					}
					control.disable({ emitEvent: false });
				}
			});
		});
	}

	disableFormControlsByPrefix({ prefix }: { prefix: string }): void {
		// check if the disabled field is active for this fieldKey
		// loop through all controls in the form
		Object.keys(this.form.controls)
			// keep only those starting with the given prefix
			.filter(controlName => controlName.startsWith(prefix))
			.forEach(controlName => {
				this.form.get(controlName)?.disable({ emitEvent: false });
			});
	}

	isAiTechnicalInterviewSelected({ dropdownKey }: { dropdownKey: string }): boolean {
		return (
			((this.selectedInviewsData[dropdownKey] as InviewsTargetedProfileGetModel)
				?.target_profile_type as InviewsType)?.key === AI_TECHNICAL_INTERVIEW
		);
	}

	get isInviewsDropdownsDisabled(): boolean {
		return (
			!this.canEditInviewsJobs ||
			(!!this.numberOfApplications && !this.isCopy) ||
			this.isDisabled ||
			(this.isPublish && !this.canEditOnPublish)
		);
	}

	openApproversModal({ orgStructureLevel }: { orgStructureLevel: Level }): void {
		const values = objectDeepCopy(this.approversLevels);
		const currentUnitId = this.form.value?.orgStructureLevels?.[
			this.jobPostSubmitService.getLevelControlName('orgStructureLevels', orgStructureLevel)
		];
		const modalReference = this.modalService.open(OrgStructureApproversModalComponent);
		modalReference.componentInstance.approversLevels = values;
		modalReference.componentInstance.selectedLevelId = orgStructureLevel._id;
		modalReference.componentInstance.currentUnitId = currentUnitId;
		modalReference.componentInstance.canFilterByOrgStructure = this.filterByOrg;
		modalReference.componentInstance.orgStructure = this.selectedOrgStructure;
		modalReference.result
			.then(approvers => {
				this.approversLevels = approvers;
				this.approversLevelsChange.emit(approvers);
			})
			.catch(() => {});
	}
}
