import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { InputBuilderService } from '@shared/components/input-builder/input-builder.service';
import { List } from '@shared/models/dropdown-values.model';
import { DynamicDocumentsList } from '@shared/models/dynamic-document.model';
import { DynamicInput, Option, SelectedDate } from '@shared/models/dynamic-input.model';
import {
	CheckListItem,
	CustomEmail,
	IApproversLevels,
	IInChargeLevels,
	IJoiningDatesChanged,
	InchargeLevels,
} from '@shared/models/stages.model';
import { User, UsersList } from '@shared/models/user.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ListService } from '../../../dropdown-values/list/list.service';
import { DynamicDocumentService } from '../../../dynamic-document/dynamic-document.service';
import { UsersService } from '../../../users/services/users.service';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import {
	BAYANATI_GRADE,
	CHECKLIST_FILE_TYPES,
	COMPOSITE,
	DROPDOWN_VALUES_SECTION_TYPES,
	DYNAMIC_DOCUMENT,
	EMPLOYEE_EMAIL,
	INPUT_BUILDER_TYPES,
	IS_EXPORTABLE_ALLOW_LIST,
	REFERENCE_CHECK,
	VISA_MANAGEMENT,
} from '@shared/constants/inputs';
import { HIDDEN_FIELDS } from '@shared/constants/general';
import { IN_CHARGE, IN_CHARGE_REFERENCE, STAKEHOLDERS_USERS_TYPES } from '@shared/constants/users';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { AlertTemplatesService } from '../../../alert-templates/service/alert-templates.service';
import { AlertTemplate, AlertTemplatesResponse } from '@shared/models/templates';
import { EMAIL_ACTION, USER_ACTION } from '@shared/constants/stages';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { SalaryRangeService } from '../../../offer-settings/salary-scale/salary-range/salary-range.service';
import { InchargeFormModel } from '@shared/models/checklist.mode';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { Admin } from '@shared/models/admin.model';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-stage-checklist-item-form',
	templateUrl: './stage-checklist-item-form.component.html',
	styleUrls: ['./stage-checklist-item-form.component.scss'],
})
export class StageChecklistItemFormComponent implements OnInit {
	@Input() itemObject: CheckListItem | null = null;
	@Input() editMode = false;
	@Input() salaryScaleLevels: SalaryScaleLevel[] = [];
	@Output() formSubmitted = new EventEmitter();
	form: FormGroup | null = null;
	isCompositeFieldLogicEnabled = false;
	modalSchema: ModalWrapper = { isHeaderWithBorder: true, withPadding: false };
	joiningDates?: SelectedDate[];
	availableInputTypes = [
		INPUT_BUILDER_TYPES.TEXT_INPUT,
		INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		INPUT_BUILDER_TYPES.DATE,
	];
	DYNAMIC_DOCUMENT = DYNAMIC_DOCUMENT;
	COMPOSITE = COMPOSITE;
	inputsFormGroup = new FormArray([]);
	hiddenFields = HIDDEN_FIELDS;
	customEmailsOptions: Option[] = [];
	isCustomEmailEnabled = false;
	keyReference = Math.random();
	IS_EXPORTABLE_ALLOW_LIST = IS_EXPORTABLE_ALLOW_LIST;
	isFormLoading = true;
	isFieldShown = true;
	isMultiInchargeShown = true;
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.stages_builder.item_name_v1',
		placeholder: 'settings.stages_builder.enter_item_name',
		validation: {
			required: true,
		},
	});

	projectLocations: InputBase<string> = new Dropdown({
		key: 'projectLocations',
		label: 'settings.stages_builder.project_locations_v1',
		options: [],
		config: {
			isSearchable: true,
			multiple: true,
		},
	});
	isSensitiveDataCheckbox: DynamicInput = {
		key: 'is_sensitive_data',
		label: 'settings.form_builder.is_sensitive_data',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	isSecondaryEmailCheckbox: DynamicInput = {
		key: 'is_secondary_email',
		label: 'settings.form_builder.is_secondary_email',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	inchargeOfficers: DynamicInput = {
		key: 'incharge_officers',
		label: 'settings.stages_builder.officers',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		config: {
			hideTopLabel: true,
			isSearchable: true,
			multiple: true,
			resetOnDisable: true,
		},
	};
	inchargeOfficersInputs: DynamicInput[] = [];
	officerApprovers: DynamicInput = {
		key: 'officer_approvers',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.officers',
		options: [],

		config: {
			hideTopLabel: true,
			multiple: true,
			resetOnDisable: true,
		},
	};

	multiOfficerApprovers: DynamicInput = {
		key: 'officer_approvers',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.officers',
		options: [],

		config: {
			hideTopLabel: true,
			multiple: true,
			resetOnDisable: true,
		},
	};
	excludeProjectLocations: InputBase<boolean> = new Checkbox({
		key: 'exclude_project_locations',
		label: 'settings.stages_builder.exclude_project_locations_v1',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	candidateNationalities: InputBase<string> = new Dropdown({
		key: 'candidateNationalities',
		label: 'settings.stages_builder.candidate_nationalities_v1',
		options: [],
		config: {
			isSearchable: true,
			multiple: true,
		},
	});
	excludeCandidateNationalities: InputBase<boolean> = new Checkbox({
		key: 'exclude_candidate_nationalities',
		label: 'settings.stages_builder.exclude_candidate_nationalities_v1',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	countryOfResidence: InputBase<string> = new Dropdown({
		key: 'countryOfResidence',
		label: 'settings.stages_builder.country_of_residence',
		options: [],
		config: {
			isSearchable: true,
			multiple: true,
		},
	});
	excludeCountriesOfResidence: InputBase<boolean> = new Checkbox({
		key: 'exclude_countries_of_residence',
		label: 'settings.stages_builder.exclude_countries_of_residence_v1',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	documentUpload: InputBase<boolean> = new Checkbox({
		key: 'document',
		label: 'settings.stages_builder.document_upload',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	requiredField: InputBase<boolean> = new Checkbox({
		key: 'required_field',
		label: 'settings.stages_builder.required_field',
		placeholder: 'settings.stages_builder.required_field',
		config: {
			hideTopLabel: true,
		},
	});
	twoWayUpload: InputBase<boolean> = new Checkbox({
		key: 'two_way_upload',
		label: 'settings.stages_builder.two_way_upload',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	availableForJobSeeker: DynamicInput = {
		key: 'available_for_job_seeker',
		label: 'settings.stages_builder.available_for_job_seeker',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	uploadFromRecruiter: DynamicInput = {
		key: 'uploadFromRecruiter',
		label: 'settings.stages_builder.recruiter',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,

		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	};
	uploadFromHiringManager: DynamicInput = {
		key: 'uploadFromHiringManager',
		label: 'settings.stages_builder.hiring_manager',
		placeholder: '',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	uploadFromAgency: DynamicInput = {
		key: 'uploadFromAgency',
		label: 'settings.stages_builder.agency',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	};
	uploadFromCandidate: DynamicInput = {
		key: 'uploadFromCandidate',
		label: 'settings.stages_builder.candidate',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	};
	uploadFromOfficer: DynamicInput = {
		key: 'uploadFromOfficer',
		label: 'settings.stages_builder.onboarding_officer',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	};
	dynamicDocument: InputBase<string> = new Dropdown({
		key: 'dynamic_document',
		label: 'settings.form_builder.dynamic_document',
		options: [],
		validation: {
			required: false,
		},
		config: { isSearchable: true },
	});
	recruiterCanConfirm: DynamicInput = {
		key: 'recruiterCanConfirm',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		label: 'settings.stages_builder.recruiter',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	};
	hiringManagerCanConfirm: DynamicInput = {
		key: 'hiringManagerCanConfirm',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		label: 'settings.stages_builder.hiring_manager',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	};
	agencyCanConfirm: DynamicInput = {
		key: 'agencyCanConfirm',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		label: 'settings.stages_builder.agency',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	};
	officerCanConfirm: DynamicInput = {
		key: 'officerCanConfirm',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		label: 'settings.stages_builder.onboarding_officer',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	};
	candidateCanConfirm: DynamicInput = {
		key: 'candidateCanConfirm',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		label: 'settings.stages_builder.candidate',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	};
	isHospital: DynamicInput = {
		key: 'is_hospital',
		label: 'settings.stages_builder.is_hospital',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			isSwitch: true,
			hideTopLabel: true,
		},
	};

	documentFileCheckbox: DynamicInput = {
		key: 'document_upload_checked',
		label: 'settings.stages_builder.default_template',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: { hideTopLabel: true },
	};
	documentFileUpload: DynamicInput = {
		key: 'document_upload',
		label: 'settings.stages_builder.default_template',
		type: INPUT_BUILDER_TYPES.UPLOAD,
		validations: { exists: true },
		config: {
			hideTopLabel: true,
			showPreviewContainer: true,
		},
	};

	isMultiLevelApprovers: DynamicInput = {
		key: 'is_multi_levels_approvers',
		label: 'settings.stages_builder.multi_levels_approvers',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			isSwitch: true,
			hideTopLabel: true,
		},
	};
	approversLevelsCounter = new Counter({
		key: 'approversLevelsCounter',
		label: 'settings.stages_builder.number_of_approvers_v1',
		value: 1,
		config: {
			isReadOnly: true,
			min: 1,
			isDisabled: true,
		},
	});
	dynamicInputLevelsCounter = new Counter({
		key: 'dynamicInputLevelsCounter',
		label: 'settings.form_builder.number_of_inputs',
		value: 1,
		config: {
			isReadOnly: true,
			min: 1,
			isDisabled: true,
		},
	});
	IN_CHARGE = IN_CHARGE;
	inchargeOptions: Option[] = [];
	level1Incharge: DynamicInput = {
		key: 'level1_incharge',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.level1_incharge',
		config: {
			multiple: true,
		},

		options: this.inchargeOptions,
	};
	level2Incharge: DynamicInput = {
		key: 'level2_incharge',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.level2_incharge',
		config: {
			multiple: true,
		},

		options: this.inchargeOptions,
	};
	approversCustomEmailCheckbox: DynamicInput = {
		key: 'approvers_custom_email_enabled',
		label: 'settings.stages_builder.approvers_custom_email_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	approveCustomEmail: DynamicInput = {
		key: 'approve_custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.approve_custom_email_v1',
		config: { currentOption: [], multiple: true },
		options: this.customEmailsOptions,
	};
	rejectCustomEmail: DynamicInput = {
		key: 'reject_custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.reject_custom_email',
		config: { currentOption: [], multiple: true },
		options: this.customEmailsOptions,
	};
	isExportableCheckbox: DynamicInput = {
		key: 'is_exportable',
		label: 'settings.stages_builder.exportable',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	sendAttachmentInput: DynamicInput = {
		key: 'send_attachment',
		label: 'settings.stages_builder.include_attachments',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			isSwitch: true,
			hideTopLabel: true,
			removeControllerOnDestroy: true,
		},
	};
	sendCustomEmailToggleInput: DynamicInput = {
		key: 'send_custom_email_enabled',
		label: 'settings.stages_builder.custom_email',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			removeControllerOnDestroy: true,
		},
	};
	sendByEmailTemplateInput: DynamicInput = {
		key: 'send_by_email_template',
		label: 'settings.stages_builder.custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: this.customEmailsOptions,
		config: {
			isSearchable: true,
			removeControllerOnDestroy: true,
			dropdownPosition: 'auto',
			appendToRelativeWrapper: true,
		},
	};
	sendByEmailValues: DynamicInput = {
		key: 'send_by_email_values',
		label: '',
		placeholder: 'settings.stages_builder.emails_placeholder',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			addTag: this.usersService.validateEmail,
			multiple: true,
			isSearchable: true,
			hideTopLabel: true,
			dropdownPosition: 'auto',
			appendToRelativeWrapper: true,
		},
		options: this.stagesBuilderService.buildSendByEmailOptions(),
	};
	sendByEmailOfficerInput: DynamicInput = {
		key: 'send_by_email_officers',
		label: 'talent_acquisition.onboarding_officer',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		config: {
			multiple: true,
			isSearchable: true,
			removeControllerOnDestroy: true,
		},
		validations: {
			exists: true,
		},
	};
	isMultiLevelInchargeUsers: DynamicInput = {
		key: 'is_multi_levels_incharge',
		label: 'settings.stages_builder.multi_levels_incharge',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			isSwitch: true,
			hideTopLabel: true,
			removeControllerOnDestroy: true,
		},
	};
	inchargeLevelsCounter = new Counter({
		key: 'inchargeLevelsCounter',
		label: 'settings.stages_builder.number_of_incharge',
		value: 1,
		config: {
			isReadOnly: true,
			min: 1,
			isDisabled: true,
		},
	});
	requestOnDemandInput: DynamicInput = {
		key: 'request_on_demand',
		label: 'settings.stages_builder.request_on_demand',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	assignInchargeDuringHiringProcess: DynamicInput = {
		key: 'assign_incharge_during_hiring_process',
		label: 'settings.stages_builder.assign_incharge_during_hiring_process',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			removeControllerOnDestroy: true,
		},
	};
	allowedUploadTypesInput: DynamicInput = {
		key: 'accepted_upload_types',
		label: 'settings.form_builder.accepted_types',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			multiple: true,
		},
		validations: {
			exists: true,
		},
		options: Object.keys(CHECKLIST_FILE_TYPES).map(label => {
			return {
				_id: CHECKLIST_FILE_TYPES[label],
				option: this.translateService.instant(`fields_list.${label}`),
			};
		}),
		answer: Object.values(CHECKLIST_FILE_TYPES),
	};

	showReferenceErrorMessageLimits = false;
	canApproveError = false;
	inChargeUploadError = false;
	inChargeLevelsError = false;
	selectedProjectLocations: any[] = [];
	selectedCandidateNationalities: any[] = [];
	selectedCountryOfResidence: any[] = [];
	isMultiPeriodJoiningDateCalendar = false;
	additionalInputOptions = [
		{
			key: VISA_MANAGEMENT,
			value: VISA_MANAGEMENT,
		},
		{
			key: DYNAMIC_DOCUMENT,
			value: DYNAMIC_DOCUMENT,
		},
		{
			key: REFERENCE_CHECK,
			value: REFERENCE_CHECK,
		},
		{
			key: COMPOSITE,
			value: COMPOSITE,
		},
		{
			key: EMPLOYEE_EMAIL,
			value: EMPLOYEE_EMAIL,
		},
	];
	multiInchargeAvailableInputs = [
		{ key: DYNAMIC_DOCUMENT, value: DYNAMIC_DOCUMENT },
		{
			key: EMPLOYEE_EMAIL,
			value: EMPLOYEE_EMAIL,
		},
	];
	availableAdditionalInputOptions = this.additionalInputOptions;
	officers: Option[] = [];
	showCanApprove = false;
	shouldShowSendByEmailOfficers = false;
	dropDownOptions: Option[] = [];
	selectedInputType = '';
	BAYANATI_GRADE = BAYANATI_GRADE;
	isUploading = false;
	approversInputMap = {
		[IN_CHARGE.RECRUITER]: this.recruiterCanConfirm,
		[IN_CHARGE.AGENCY]: this.agencyCanConfirm,
		[IN_CHARGE.HIRING_MANAGER]: this.hiringManagerCanConfirm,
		[IN_CHARGE.CANDIDATE]: this.candidateCanConfirm,
		[IN_CHARGE.OFFICER]: this.officerCanConfirm,
	};
	multiEmployerEnabled = false;
	hasApprovers = false;
	salaryScaleLevelsSchemas: DynamicInput[] = [];
	currentLanguage = '';
	REFERENCE_CHECK = REFERENCE_CHECK;
	compositeInputFields: DynamicInput[] = [];
	approversList = [
		'recruiterCanConfirm',
		'hiringManagerCanConfirm',
		'agencyCanConfirm',
		'candidateCanConfirm',
		'officerCanConfirm',
		'officer_approvers',
	];
	ADMIN_ROLES = ADMIN_ROLES;
	canUpdateApprovers = false;
	constructor(
		public modal: NgbActiveModal,
		private inputsGeneratorService: InputsGeneratorService,
		private inputBuilderService: InputBuilderService,
		private listService: ListService,
		public websiteSettingsService: WebsiteSettingsService,
		private dynamicDocumentService: DynamicDocumentService,
		private usersService: UsersService,
		private ref: ChangeDetectorRef,
		private alertTemplatesService: AlertTemplatesService,
		public currentUserService: CurrentUserService,
		public salaryRangeService: SalaryRangeService,
		private stagesBuilderService: StagesBuilderService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}
	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.canUpdateApprovers = this.currentUserService.hasPermission(
			ADMIN_ROLES.JOB_POST_UPDATE_APPROVERS_ON_ONBOARDING_STAGE,
		);
		this.modalSchema.title = this.editMode
			? 'settings.stages_builder.edit_check_list_item_v1'
			: 'settings.stages_builder.add_new_check_list_item_v1';
		this.modalSchema.submitLabel = this.modalSchema.title;

		this.showCanApprove =
			!!this?.itemObject?.document || this?.itemObject?.input_definition?.type === DYNAMIC_DOCUMENT;
		// here we need to load countries for all dropdowns: nationality and project location and countryOfResidence and we need to make sure that the selected values are in the dropdown first 10 items, else we need to add them
		this.loadCountries({ term: '', field: 'all' }).subscribe(() => {
			this.itemObject?.selectedProjectLocations?.forEach((projectLocation: any) => {
				const projectLocationExist = this.projectLocations.options?.find(country => {
					return country.key === projectLocation.key;
				});
				if (!projectLocationExist) {
					this.projectLocations.options?.push({
						id: this.projectLocations.options.length,
						key: projectLocation.key,
						value: projectLocation.value,
					});
				}
			});
			this.compositeInputFields = this.initializeCompositeInputFields();

			this.itemObject?.selectedCandidateNationalities?.forEach((nationality: any) => {
				const nationalityExist = this.candidateNationalities.options?.find(country => {
					return country.key === nationality.key;
				});
				if (!nationalityExist) {
					this.candidateNationalities.options?.push({
						id: this.candidateNationalities.options.length,
						key: nationality.key,
						value: nationality.value,
					});
				}
			});
			this.itemObject?.selectedCountryOfResidence?.forEach((countryOfResidence: any) => {
				const countryOfResidenceExist = this.countryOfResidence.options?.find(country => {
					return country.key === countryOfResidence.key;
				});
				if (!countryOfResidenceExist) {
					this.countryOfResidence.options?.push({
						id: this.countryOfResidence.options.length,
						key: countryOfResidence.key,
						value: countryOfResidence.value,
					});
				}
			});
		});
		this.buildForm();
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.isMultiPeriodJoiningDateCalendar = websiteSettings.enable_multi_period_joining_date_calendar;
		if (websiteSettings.bayanati_settings?.enabled) {
			this.additionalInputOptions.push({
				key: BAYANATI_GRADE,
				value: BAYANATI_GRADE,
			});
			this.isCustomEmailEnabled = websiteSettings?.custom_email_enabled;
			if (this.isCustomEmailEnabled) {
				this.loadCustomEmail();
			}
			this.additionalInputOptions = [...this.additionalInputOptions];
		}
		this.multiEmployerEnabled = websiteSettings.multi_employer_enabled;
		this.isCompositeFieldLogicEnabled = websiteSettings.checklist_composite_field_logic_enabled;
		this.inchargeOptions = Object.values(IN_CHARGE)
			.filter(incharge => incharge !== IN_CHARGE.AGENCY || !this.multiEmployerEnabled)
			.map((incharge: string) => {
				return {
					_id: incharge,
					option: `settings.stages_builder.${incharge.toLowerCase()}`,
				};
			});

		this.level1Incharge = {
			...this.level1Incharge,
			options: this.inchargeOptions,
		};
		this.level2Incharge = {
			...this.level2Incharge,
			options: this.inchargeOptions,
		};

		this.loadOfficers();
		this.ref.detectChanges();
		if (this.itemObject) {
			this.fillFormWithCheckListItem(this.itemObject);
		}
		// Used to make sure approvers custom emails get filled on Edit.
		this.isFormLoading = false;
		this.inChargeCheckBoxUpdated();
		if (this.shouldDisableTypesInputOptions()) {
			this.disableAdditionalInputOptionsInEditMode();
		}
	}

	disableAdditionalInputOptionsInEditMode(): void {
		this.form?.get('inputTypes')?.disable();
	}
	shouldDisableTypesInputOptions(): boolean {
		const inputDefinitionType = this.itemObject?.input_definition?.type;
		const typesToDisable = [REFERENCE_CHECK];
		return !!(this.editMode && inputDefinitionType && typesToDisable.includes(inputDefinitionType));
	}

	initializeCompositeInputFields(): DynamicInput[] {
		return (
			this.itemObject?.additional_inputs?.map((input, index) => {
				return {
					_id: input._id,
					...this.inputBuilderService.formatPayLoad(this.inputLevels.controls[index] as FormGroup),
				};
			}) || []
		);
	}

	loadCustomEmail(): void {
		this.alertTemplatesService.getCustomEmails().subscribe((customEmails: AlertTemplatesResponse) => {
			this.customEmailsOptions = customEmails?.docs?.map((email: AlertTemplate) => {
				return {
					_id: email._id,
					option: email.name,
				};
			});
			if (this.canUpdateApprovers) {
				this.sendByEmailTemplateInput = {
					...this.sendByEmailTemplateInput,
					options: this.customEmailsOptions,
				};
			}
			this.approveCustomEmail.options = this.customEmailsOptions;
			this.rejectCustomEmail.options = this.customEmailsOptions;
			this.keyReference = Math.random();
		});
	}

	loadOfficers(): void {
		this.usersService
			.getUsersList({ role_key: FIXED_ROLES.officer.key, limit: 1000 })
			.subscribe((res: UsersList) => {
				this.officers = this.usersService.mapUsersToOptions(res?.docs || []);
				this.inchargeOfficers.options = this.officers;
				this.sendByEmailOfficerInput = {
					...this.sendByEmailOfficerInput,
					options: this.officers,
				};
				this.multiOfficerApprovers = { ...this.multiOfficerApprovers, options: this.officers };
				this.fillOfficersDropDownOptions().then(() => {
					this.ref.detectChanges();
					this.officersListUpdated();
				});
			});
	}

	fillFormWithCheckListItem({
		can_confirm,
		custom_emails,
		name,
		document,
		two_way_upload,
		available_for_job_seeker,
		required_field,
		input_definition,
		is_multi_levels_approvers,
		level1_incharge,
		level2_incharge,
		incharge_officers,
		is_exportable,
		is_sensitive_data,
		is_multi_levels_incharge,
		request_on_demand,
		assign_incharge_during_hiring_process,
		additional_inputs,
		use_as_variable,
		accepted_upload_types,
	}: CheckListItem): void {
		const { is_joining_date, is_joining_date_time, selected_joining_dates, allowed_joining_days } =
			input_definition || {};
		if (is_joining_date || is_joining_date_time) {
			if (this.isMultiPeriodJoiningDateCalendar) {
				this.joiningDates = selected_joining_dates || [];
			}
		}
		const inchargeOfficers: string[] =
			incharge_officers?.map((officer: Admin) => officer?._id ?? officer.toString())?.filter(Boolean) || [];
		const levels = can_confirm.map((level: any) => {
			const approveCustomEmail = custom_emails
				?.find((emailAction: CustomEmail) => emailAction.action === EMAIL_ACTION.SHARE_WITH_APPROVERS)
				?.email_list?.find(email => email.level === level.order)?.email;
			const rejectCustomEmail = custom_emails
				?.find((emailAction: CustomEmail) => emailAction.action === EMAIL_ACTION.REJECTED_CHECK_LIST_ITEM)
				?.email_list?.find(email => email.level === level.order)?.email;
			return {
				approvers_custom_email_enabled: !!custom_emails
					?.find((emailAction: CustomEmail) =>
						[EMAIL_ACTION.REJECTED_CHECK_LIST_ITEM, EMAIL_ACTION.SHARE_WITH_APPROVERS].includes(
							emailAction.action,
						),
					)
					?.email_list?.find(email => email.level === level.order),
				approve_custom_email: approveCustomEmail,
				reject_custom_email: rejectCustomEmail,
				recruiterCanConfirm: !!level.approvers?.find((approver: any) => approver.includes(IN_CHARGE.RECRUITER)),
				hiringManagerCanConfirm: !!level.approvers?.find((approver: any) =>
					approver.includes(IN_CHARGE.HIRING_MANAGER),
				),
				agencyCanConfirm: !!level.approvers?.find((approver: any) => approver.includes(IN_CHARGE.AGENCY)),
				candidateCanConfirm: !!level.approvers?.find((approver: any) => approver.includes(IN_CHARGE.CANDIDATE)),
				officerCanConfirm: !!level.approvers?.find((approver: any) => approver.includes(IN_CHARGE.OFFICER)),
				[this.officerApprovers.key]:
					level.officer_approvers
						?.map((officer: User) => officer?._id || officer.toString())
						?.filter((item: string) => item) || [],
			};
		});
		const inchargeLevels = this.selectedInputType === REFERENCE_CHECK ? [] : this.getInChargeLevels();
		this.form?.patchValue({
			name,
			projectLocations: this.itemObject?.selectedProjectLocations?.map(
				(projectLocation: any) => projectLocation?.key,
			),
			exclude_project_locations: this.itemObject?.exclude_project_locations,
			candidateNationalities: this.itemObject?.selectedCandidateNationalities?.map(
				(nationality: any) => nationality?.key,
			),
			exclude_candidate_nationalities: this.itemObject?.exclude_candidate_nationalities,
			countryOfResidence: this.itemObject?.selectedCountryOfResidence?.map(
				(countryOfResidence: any) => countryOfResidence?.key,
			),
			...((is_joining_date || is_joining_date_time) && {
				allowed_joining_days: allowed_joining_days || [],
			}),
			exclude_countries_of_residence: this.itemObject?.exclude_countries_of_residence,
			document,
			two_way_upload,
			available_for_job_seeker,
			required_field,
			dynamic_document: input_definition?.dynamic_document || [],
			levels,
			incharge_officers: inchargeOfficers,
			is_hospital: !!input_definition?.is_hospital,
			document_upload: this.itemObject?.document_upload?.file_key,
			is_multi_levels_approvers,
			is_multi_levels_incharge,
			approversLevelsCounter: can_confirm.length || 1,
			dynamicInputLevelsCounter: additional_inputs?.length || 1,
			inchargeLevelsCounter: inchargeLevels.length || 1,
			cc_stakeholders_dropdown: this.stagesBuilderService.combineStakeholders(this.itemObject as CheckListItem),
			bcc_stakeholders_dropdown: this.stagesBuilderService.combineBccStakeholders(
				this.itemObject as CheckListItem,
			),
		});
		// this for patch  officer approvers because there is ngif on the input
		let sendByEmailValues: string[] = [];
		let hasCustomEmail = false;
		let sendAttachmentValue = false;
		let customEmailValue: string | null = null;
		let sendByEmailOfficers: string[] = [];
		if (this.canUpdateApprovers) {
			sendByEmailValues = [
				...(this.itemObject?.send_by_email?.roles || []),
				...(this.itemObject?.send_by_email?.emails || []),
			];
			hasCustomEmail = !!this.itemObject?.send_by_email?.custom_email;
			sendAttachmentValue = !!this.itemObject?.send_by_email?.send_attachment;
			customEmailValue = this.itemObject?.send_by_email?.custom_email || null;
			sendByEmailOfficers = this.itemObject?.send_by_email?.officer_ids || [];
		}
		this.ref.detectChanges();
		this.form?.patchValue({
			level1_incharge,
			level2_incharge,
			...(this.canUpdateApprovers && {
				send_attachment: sendAttachmentValue,
				send_by_email_template: customEmailValue,
				send_custom_email_enabled: hasCustomEmail,
				send_by_email_values: sendByEmailValues,
				send_by_email_officers: sendByEmailOfficers,
			}),
		});
		if (this.itemObject?.document_upload?.checked) {
			this.form?.patchValue({
				[this.documentFileCheckbox.key]: this.itemObject?.document_upload?.checked,
			});
			this.documentFileUpload.answer = [this.itemObject?.document_upload?.file_key + ''];
		}
		// set initial value for this.selectedProjectLocations, this.selectedCandidateNationalities and for this.selectedCountryOfResidence
		this.selectedProjectLocations = this.itemObject?.selectedProjectLocations?.slice() || [];
		this.selectedCandidateNationalities = this.itemObject?.selectedCandidateNationalities?.slice() || [];
		this.selectedCountryOfResidence = this.itemObject?.selectedCountryOfResidence?.slice() || [];
		this.documentUploadUpdated({ checked: !!document });
		this.canConfirmCheckboxUpdated();
		this.selectedInputType = this.itemObject?.input_definition?.type || '';
		this.updateFieldsBasedOnMultiInchargeValue({ checked: is_multi_levels_incharge });
		this.updateMultiInchargeVisibility();
		if (document && two_way_upload) {
			this.twoWayUploadChanged();
			this.form?.patchValue({
				[this.inchargeOfficers.key]: inchargeOfficers,
			});
			this.level2Incharge = {
				...this.level2Incharge,
				options: this.inchargeOptions.filter(
					(option: Option) => !this.form?.value?.[this.level1Incharge.key]?.includes(option._id),
				),
			};
			this.level1Incharge = {
				...this.level1Incharge,
				options: this.inchargeOptions.filter(
					(option: Option) => !this.form?.value?.[this.level2Incharge.key]?.includes(option._id),
				),
			};
		}
		this.form?.patchValue({
			levels,
			inchargeLevels,
		});
		this.form?.patchValue({
			is_exportable,
			is_sensitive_data,
			request_on_demand,
			assign_incharge_during_hiring_process,
			use_as_variable,
			accepted_upload_types,
		});
		if (this.canUpdateApprovers) {
			this.sendByEmailValues = this.stagesBuilderService.buildSendByEmailsInput({
				values: sendByEmailValues,
				currentInput: this.sendByEmailValues,
			});
			this.sendAttachmentInput = {
				...this.sendAttachmentInput,
				value: !!this.itemObject?.send_by_email?.send_attachment,
			};
			this.sendCustomEmailToggleInput = {
				...this.sendCustomEmailToggleInput,
				value: hasCustomEmail,
			};
			this.sendByEmailTemplateInput = {
				...this.sendByEmailTemplateInput,
				answer: this.itemObject?.send_by_email?.custom_email
					? [this.itemObject?.send_by_email?.custom_email]
					: undefined,
			};
			this.sendByEmailOfficerInput = {
				...this.sendByEmailOfficerInput,
				answer: this.itemObject?.send_by_email?.officer_ids ? sendByEmailOfficers : undefined,
			};
		}
		this.dynamicDocument = {
			...this.dynamicDocument,
			value: this.itemObject?.input_definition?.dynamic_document,
		};
		this.ref.detectChanges();
		this.form?.patchValue({
			level1_incharge,
			level2_incharge,
		});
		this.allowedUploadTypesChanged();
		if (this.canUpdateApprovers) {
			this.sendByEmailValuesChanged({ id: sendByEmailValues });
		}
	}

	updateFieldsBasedOnMultiInchargeValue({ checked }: { checked: boolean }): void {
		if (checked) {
			this.form?.patchValue({ document: false, two_way_upload: false });
			this.documentUploadUpdated({ checked: false });
		}
		this.availableAdditionalInputOptions = checked
			? this.multiInchargeAvailableInputs
			: this.additionalInputOptions;
		this.isFieldShown = !checked;
	}

	uncheckOtherFieldIfChecked({ checked, field }: { checked: boolean; field: string }): void {
		if (checked) {
			this.form?.patchValue({ [field]: false });
		}
	}

	updateMultiInchargeVisibility(): void {
		const documentUploadValue = this.form?.getRawValue()?.document;
		const isMultiInchargeHidden =
			[BAYANATI_GRADE, VISA_MANAGEMENT, COMPOSITE].includes(this.selectedInputType) || documentUploadValue;
		if (isMultiInchargeHidden) {
			this.form?.patchValue({ is_multi_levels_incharge: false });
		}
		this.isMultiInchargeShown = !isMultiInchargeHidden;
	}

	getInChargeLevels(): InchargeFormModel[] {
		const levels = this.itemObject?.incharge_levels.map((level: InchargeLevels) => {
			const inchargeUsers = new Set(level.incharge);
			return {
				uploadFromRecruiter: inchargeUsers.has(IN_CHARGE.RECRUITER),
				uploadFromHiringManager: inchargeUsers.has(IN_CHARGE.HIRING_MANAGER),
				uploadFromAgency: inchargeUsers.has(IN_CHARGE.AGENCY),
				uploadFromCandidate: inchargeUsers.has(IN_CHARGE.CANDIDATE),
				uploadFromOfficer: inchargeUsers.has(IN_CHARGE.OFFICER),
				incharge_officers: this.getInchargeOfficers({ inchargeLevel: level }),
			};
		});
		return levels || [];
	}

	getInchargeOfficers({ inchargeLevel }: { inchargeLevel: InchargeLevels }): string[] {
		return inchargeLevel.incharge_officers?.filter((item: string) => item) || [];
	}

	buildForm(): void {
		this.approversLevelsCounter = {
			...this.approversLevelsCounter,
			value: this.itemObject?.can_confirm.length || 1,
		};
		this.inchargeLevelsCounter = {
			...this.inchargeLevelsCounter,
			value: this.itemObject?.incharge_levels.length || 1,
		};
		this.dynamicInputLevelsCounter = {
			...this.dynamicInputLevelsCounter,
			value: this.itemObject?.additional_inputs?.length || 1,
		};

		this.form = this.inputsGeneratorService.generateFormGroup([
			this.name,
			this.projectLocations,
			this.excludeProjectLocations,
			this.candidateNationalities,
			this.excludeCandidateNationalities,
			this.countryOfResidence,
			this.excludeCountriesOfResidence,
			this.documentUpload,
			this.requiredField,
			this.twoWayUpload,

			this.approversLevelsCounter,
			this.inchargeLevelsCounter,
			this.dynamicDocument,
			this.dynamicInputLevelsCounter,
		]);
		const { is_joining_date, is_joining_date_time } = this.itemObject?.input_definition || {};
		if (is_joining_date || is_joining_date_time) {
			this.form.addControl('allowed_joining_days', new FormControl([]));
		}
		this.form.addControl('levels', new FormArray([new FormGroup({})]));
		this.form.addControl('inchargeLevels', new FormArray([new FormGroup({})]));
		this.form.addControl('additional_inputs', new FormArray([new FormGroup({})]));
		this.addInchargeOfficerInput();
		this.initializeSalaryScaleLevels();
		this.itemObject?.can_confirm.forEach((_, index) => {
			if (index > 0) {
				this.addLevel();
			}
		});
		this.itemObject?.incharge_levels.forEach((_, index) => {
			if (index > 0) {
				this.addInchargeLevel();
			}
		});
		this.prepareAdditionalInputsFormArray();
		this.loadDynamicDocuments();
		this.assignDefaultTemplateAllowedFiles({
			allowedUploadTypes: this.itemObject?.accepted_upload_types,
		});
	}

	prepareAdditionalInputsFormArray(): void {
		this.itemObject?.additional_inputs?.forEach((_, index) => {
			if (index > 0) {
				this.addDynamicInput();
			}
		});
	}

	loadCountries(option: { term: string; field: string }): Observable<List> {
		return this.listService
			.getList(
				apiPaths.admin.dropdownValues.countries,
				{ name: option.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.pipe(
				map(response => {
					if (option.field === 'projectLocations' || option.field === 'all') {
						this.projectLocations.options?.splice(
							0,
							this.projectLocations.options?.length || 0,
							...response.docs.map((fieldObject: any, index: number) => {
								return {
									id: index,
									key: fieldObject._id,
									value: fieldObject.job_post,
								};
							}),
						);
					}
					if (option.field === 'candidateNationalities' || option.field === 'all') {
						this.candidateNationalities.options?.splice(
							0,
							this.candidateNationalities.options?.length || 0,
							...response.docs.map((fieldObject: any, index: number) => {
								return {
									id: index,
									key: fieldObject._id,
									value: fieldObject.job_post,
								};
							}),
						);
					}
					if (option.field === 'countryOfResidence' || option.field === 'all') {
						this.countryOfResidence.options?.splice(
							0,
							this.countryOfResidence.options?.length || 0,
							...response.docs.map((fieldObject: any, index: number) => {
								return {
									id: index,
									key: fieldObject._id,
									value: fieldObject.job_post,
								};
							}),
						);
					}
					return response;
				}),
			);
	}

	initializeSalaryScaleLevels(): void {
		this.salaryScaleLevelsSchemas = this.salaryRangeService.generateSalaryScaleLevels({
			salaryScaleLevels: this.salaryScaleLevels,
			selectedUnits: this.itemObject?.salary_scale_units,
			formGroup: this.form,
			controlName: 'salary_scale_units',
		});
	}

	get salaryScaleLevelsFormGroup(): FormGroup {
		return this.form?.get('salary_scale_units') as FormGroup;
	}

	documentUploadUpdated({ checked }: { checked: boolean }): void {
		const allowedUploadTypesFormControl = this.form?.get(this.allowedUploadTypesInput.key);
		if (checked) {
			// incase of editMode, we need to handle previous selected data if DYNAMIC
			this.inputTypeChanged({ id: this.itemObject?.input_definition?.type });
			this.showCanApprove = true;
			allowedUploadTypesFormControl?.setValidators([Validators.required]);
		} else {
			this.showCanApprove = false;
			this.removeTwoWayUploadIncharge();
			allowedUploadTypesFormControl?.clearValidators();
		}
		this.form?.get(this.isSensitiveDataCheckbox.key)?.setValue(false);
		if (this.itemObject) {
			this.itemObject.document = checked;
		}
		this.updateMultiInchargeVisibility();
		this.validateForm();
		this.resetInChargeError();
	}

	resetInChargeError(): void {
		this.inChargeUploadError = false;
		this.inChargeLevelsError = false;
	}

	resetCheckboxes(): void {
		this.resetInchargeLevels();
		this.levels.controls.forEach(formGroup => {
			formGroup?.get(this.candidateCanConfirm.key)?.setValue(false);
			formGroup?.get(this.agencyCanConfirm.key)?.setValue(false);
			formGroup?.get(this.officerCanConfirm.key)?.setValue(false);
			formGroup?.get(this.recruiterCanConfirm.key)?.setValue(false);
			formGroup?.get(this.hiringManagerCanConfirm.key)?.setValue(false);
		});
		this.resetInChargeError();
	}

	isApproversLevelsSelected(): boolean {
		const approversLevels = this.form?.value?.levels;
		if (!approversLevels) {
			return false;
		}

		return approversLevels.every(
			(level: IApproversLevels) =>
				level.recruiterCanConfirm ||
				level.hiringManagerCanConfirm ||
				level.agencyCanConfirm ||
				level.candidateCanConfirm ||
				level.officerCanConfirm,
		);
	}
	isInchargeLevelsSelected(): boolean {
		const inChargeLevels = this.form?.getRawValue()?.inchargeLevels;
		if (!inChargeLevels) {
			return false;
		}

		return inChargeLevels.every(
			(level: IInChargeLevels, index: number) =>
				(this.selectedInputType === REFERENCE_CHECK && index === 2) ||
				level.uploadFromRecruiter ||
				level.uploadFromHiringManager ||
				level.uploadFromAgency ||
				level.uploadFromCandidate ||
				level.uploadFromOfficer,
		);
	}
	validateFormErrors(): boolean {
		const isAssignInchargeEnabled = this.form?.value?.assign_incharge_during_hiring_process;
		const hasUploadFile =
			this.form?.getRawValue()[this.documentUpload.key] && this.form?.getRawValue()[this.twoWayUpload.key];
		this.inChargeLevelsError = !isAssignInchargeEnabled && !hasUploadFile && !this.isInchargeLevelsSelected();
		this.inChargeUploadError = !isAssignInchargeEnabled && !this.isInChargeValid();
		const hasInChargeError = this.inChargeUploadError || this.inChargeLevelsError;
		this.canApproveError = this.isCanApproveRequired();
		return !hasInChargeError && !this.canApproveError && !this.showReferenceErrorMessageLimits;
	}

	resetInchargeLevels(): void {
		const checkboxesKeys = [
			this.uploadFromAgency.key,
			this.uploadFromCandidate.key,
			this.uploadFromRecruiter.key,
			this.uploadFromOfficer.key,
			this.uploadFromHiringManager.key,
		];
		this.inchargeLevels.controls.forEach(formGroup => {
			formGroup?.get(this.inchargeOfficers.key)?.clearValidators();
			checkboxesKeys.forEach(key => {
				formGroup?.get(key)?.setValue(false);
			});
		});
	}

	validateTwoWayUpload(formValue: any): void {
		if (formValue[this.uploadFromRecruiter.key] && formValue[this.uploadFromAgency.key]) {
			// Recruiter And Agency
			this.enableDisableControl(this.uploadFromRecruiter.key, true, true);
			this.enableDisableControl(this.uploadFromAgency.key, true, true);
		} else if (formValue[this.uploadFromRecruiter.key] && formValue[this.uploadFromCandidate.key]) {
			// Recruiter And Candidate
			this.enableDisableControl(this.uploadFromRecruiter.key, true, true);
			this.enableDisableControl(this.uploadFromCandidate.key, true, true);
		} else if (formValue[this.uploadFromOfficer.key] && formValue[this.uploadFromAgency.key]) {
			// Officer And Agency
			this.enableDisableControl(this.uploadFromOfficer.key, true, true);
			this.enableDisableControl(this.uploadFromAgency.key, true, true);
		} else if (formValue[this.uploadFromOfficer.key] && formValue[this.uploadFromCandidate.key]) {
			// Officer And Candidate
			this.enableDisableControl(this.uploadFromOfficer.key, true, true);
			this.enableDisableControl(this.uploadFromCandidate.key, true, true);
		}
	}

	twoWayUploadChanged(): void {
		const formValue = this.form?.getRawValue();
		if (this.inchargeOfficers.config) {
			if (formValue.document && formValue.two_way_upload) {
				this.inchargeOfficers.config.hideTopLabel = false;
			} else {
				this.inchargeOfficers.config.hideTopLabel = true;
			}
		}
		this.validateTwoWayUpload(formValue);
		this.removeTwoWayUploadIncharge();
		this.ref.detectChanges();
		this.validateForm();
		this.resetCheckboxes();
	}

	removeTwoWayUploadIncharge(): void {
		const formValue = this.form?.getRawValue();
		if (!formValue.document || !formValue.two_way_upload) {
			this.form?.removeControl(this.level1Incharge.key);
			this.form?.removeControl(this.level2Incharge.key);
		}
	}

	inChargeCheckBoxUpdated(): void {
		this.validateForm();
		this.enableDisableInchargeLevels();
	}

	validateForm(): void {
		const formValue = this.form?.getRawValue();
		const document = formValue?.document;
		const dynamicDocument = formValue?.inputTypes === DYNAMIC_DOCUMENT;
		const twoWayUpload = formValue[this.twoWayUpload.key];
		const inchargeLevels = formValue.inchargeLevels;
		const inchargeLevelLength = inchargeLevels.length - 1;
		const lastInchargeLevel = formValue.inchargeLevels[inchargeLevelLength];

		if (document && twoWayUpload) {
			this.disableLevel2Approvers();
		} else if (document || dynamicDocument) {
			const isAvailableForJobSeeker = formValue.available_for_job_seeker;
			const recruiterIncharageValue = inchargeLevels[0].uploadFromRecruiter;
			const candidateIncharageValue = inchargeLevels[0].uploadFromCandidate;
			if (isAvailableForJobSeeker) {
				// If the Recruiter is selected as in charge and the "Available for Jobseeker" checkbox is enabled, then only the candidate should be an approver.
				if (recruiterIncharageValue) {
					this.approversList.forEach(key => {
						this.enableDisableControl(key, this.candidateCanConfirm.key === key);
					});
				}
			} else {
				if (recruiterIncharageValue) {
					//If the Recruiter is selected as in charge and the "Available for Jobseeker" checkbox is disabled, then both the Candidate and Recruiter should be disabled as approvers.
					if (!candidateIncharageValue) {
						this.approversList.forEach(key => {
							this.enableDisableControl(key, !['recruiterCanConfirm'].includes(key));
						});
					} else {
						// If it is disabled and both the candidate and the recruiter are in charge, the system should allow me to add the recruiter as an approver
						this.enableDisableControl(this.recruiterCanConfirm.key, true);
					}
				} else {
					this.enableDisableControl(
						this.recruiterCanConfirm.key,
						(!lastInchargeLevel?.[this.uploadFromRecruiter.key] &&
							!formValue.levels[0]?.[this.officerCanConfirm.key]) ||
							(lastInchargeLevel?.[this.uploadFromRecruiter.key] &&
								lastInchargeLevel?.[this.uploadFromCandidate.key]),
					);
					formValue[this.recruiterCanConfirm.key] = this.levels.controls[0]?.get(
						this.recruiterCanConfirm.key,
					)?.value;
					this.enableDisableControl(
						this.uploadFromAgency.key,
						!formValue.levels[0]?.[this.agencyCanConfirm.key],
					);
					this.enableDisableControl(
						this.uploadFromCandidate.key,
						!formValue.levels[0]?.[this.candidateCanConfirm.key],
					);
					this.enableDisableControl(this.uploadFromOfficer.key, true);
					this.enableDisableControl(this.officerCanConfirm.key, true);
					this.enableDisableControl(
						this.hiringManagerCanConfirm.key,
						!lastInchargeLevel?.[this.uploadFromHiringManager.key],
					);

					this.enableDisableControl(
						this.uploadFromRecruiter.key,
						!!(
							!formValue.levels[0]?.[this.recruiterCanConfirm.key] ||
							(formValue.levels[0]?.[this.recruiterCanConfirm.key] &&
								lastInchargeLevel?.[this.uploadFromCandidate.key])
						),
					);

					this.enableDisableControl(
						this.agencyCanConfirm.key,
						!lastInchargeLevel?.[this.uploadFromAgency.key],
					);
					this.enableDisableControl(
						this.candidateCanConfirm.key,
						!lastInchargeLevel?.[this.uploadFromCandidate.key],
					);
					this.enableDisableCanApprovers({
						key: this.officerCanConfirm.key,
						dependingOnKey: this.recruiterCanConfirm.key,
					});
				}
			}
		} else {
			this.enableDisableControl(
				this.recruiterCanConfirm.key,
				!lastInchargeLevel?.[this.uploadFromRecruiter.key] ||
					!!(
						lastInchargeLevel?.[this.uploadFromRecruiter.key] &&
						lastInchargeLevel?.[this.uploadFromCandidate.key]
					),
			);
			formValue.levels[0][this.recruiterCanConfirm.key] = this.levels[0]?.get(
				this.recruiterCanConfirm.key,
			)?.value;

			this.enableDisableControl(this.uploadFromAgency.key, !formValue.levels[0]?.[this.agencyCanConfirm.key]);
			this.enableDisableControl(
				this.uploadFromCandidate.key,
				!formValue.levels[0]?.[this.candidateCanConfirm.key],
			);
			this.enableDisableControl(this.uploadFromOfficer.key, true);

			this.enableDisableControl(
				this.uploadFromRecruiter.key,
				!!(
					!formValue.levels[0]?.[this.recruiterCanConfirm.key] ||
					(formValue.levels[0]?.[this.recruiterCanConfirm.key] &&
						lastInchargeLevel?.[this.uploadFromCandidate.key])
				),
			);
			this.enableDisableControl(this.agencyCanConfirm.key, !lastInchargeLevel?.[this.uploadFromAgency.key]);
			this.enableDisableControl(this.candidateCanConfirm.key, !lastInchargeLevel?.[this.uploadFromCandidate.key]);
			this.enableDisableControl(this.officerCanConfirm.key, true);
			this.enableDisableControl(
				this.hiringManagerCanConfirm.key,
				!lastInchargeLevel?.[this.uploadFromHiringManager.key],
			);

			if (
				!lastInchargeLevel?.[this.uploadFromRecruiter.key] &&
				lastInchargeLevel?.[this.uploadFromAgency.key] &&
				lastInchargeLevel?.[this.uploadFromCandidate.key] &&
				lastInchargeLevel?.[this.uploadFromOfficer.key]
			) {
				// reEnable uploadFromRec since it disabled above
				this.levels.controls[0].get(this.officerCanConfirm.key)?.disable();
				this.enableDisableControl(this.uploadFromRecruiter.key, true, true);
				this.enableDisableControl(this.recruiterCanConfirm.key, true, true);
			}
			// if only recruiter. disable the rest
			if (
				lastInchargeLevel?.[this.uploadFromRecruiter.key] &&
				!lastInchargeLevel?.[this.uploadFromAgency.key] &&
				!lastInchargeLevel?.[this.uploadFromCandidate.key] &&
				!lastInchargeLevel?.[this.uploadFromOfficer.key] &&
				formValue[this.availableForJobSeeker.key]
			) {
				this.enableDisableControl(this.recruiterCanConfirm.key, false);
				this.enableDisableControl(this.agencyCanConfirm.key, false);
				this.enableDisableControl(this.officerCanConfirm.key, false);
				this.enableDisableControl(this.candidateCanConfirm.key, true);
			}
		}

		this.enableDisableOfficersDropdown();
		this.enableDisableOfficerApproversDropdown();
		this.enableDisableUploadFromOfficer({
			formControl: this.form?.controls?.incharge_officers,
			enabled:
				formValue.level1_incharge?.includes(IN_CHARGE.OFFICER) ||
				formValue.level2_incharge?.includes(IN_CHARGE.OFFICER),
		});

		// Handle Document upload
		this.showCanApprove = formValue[this.documentUpload.key] || dynamicDocument;

		this.changeDynamicDocumentValidation({ isDynamicDocumentRequired: dynamicDocument });
	}

	enableDisableInchargeLevels(): void {
		const isReferenceCheck = this.selectedInputType === REFERENCE_CHECK;
		this.stagesBuilderService.enableDisableInchargeLevels({
			inchargeLevels: this.inchargeLevels,
			inchargeArray: [
				...(isReferenceCheck ? [] : [this.uploadFromRecruiter.key]),
				this.uploadFromHiringManager.key,
				this.uploadFromCandidate.key,
				this.uploadFromAgency.key,
			],
		});
	}

	enableDisableOfficersDropdown(): void {
		(this.form?.controls?.inchargeLevels as FormArray).controls.forEach(formGroup => {
			const uploadFromOfficerValue = formGroup.value.uploadFromOfficer;
			const inchargeOfficersControl = (formGroup as FormGroup).controls.incharge_officers;
			this.enableDisableUploadFromOfficer({
				formControl: inchargeOfficersControl,
				enabled: uploadFromOfficerValue,
			});
		});
	}

	enableDisableOfficerApproversDropdown(): void {
		(this.form?.controls?.levels as FormArray).controls.forEach(formGroup => {
			const officerCanConfirmValue = formGroup.value.officerCanConfirm;
			const inchargeOfficersControl = (formGroup as FormGroup).controls.officer_approvers;
			this.enableDisableUploadFromOfficer({
				formControl: inchargeOfficersControl,
				enabled: officerCanConfirmValue,
			});
		});
	}

	enableDisableUploadFromOfficer({
		formControl,
		enabled,
	}: {
		formControl?: AbstractControl;
		enabled: boolean;
	}): void {
		if (!!enabled) {
			formControl?.setValidators(Validators.required);
		} else {
			formControl?.reset();
			formControl?.clearValidators();
		}
	}

	changeDynamicDocumentValidation({ isDynamicDocumentRequired }: { isDynamicDocumentRequired: boolean }): void {
		this.dynamicDocument.validation = { required: isDynamicDocumentRequired };
		isDynamicDocumentRequired
			? this.form?.get(this.dynamicDocument.key)?.setValidators(Validators.required)
			: this.form?.get(this.dynamicDocument.key)?.clearValidators();
	}

	joiningDatesChanged({ joiningDates }: IJoiningDatesChanged) {
		this.joiningDates = joiningDates;
	}

	enableDisableControl(controlKey: any, enabled: boolean, setEnabled = false): void {
		const firstApproverLevel = this.levels.controls[0];
		if (
			[
				'recruiterCanConfirm',
				'hiringManagerCanConfirm',
				'agencyCanConfirm',
				'candidateCanConfirm',
				'officerCanConfirm',
				'officer_approvers',
			].includes(controlKey)
		) {
			if (!!enabled) {
				firstApproverLevel?.get(controlKey)?.enable();
				if (setEnabled) {
					firstApproverLevel?.get(controlKey)?.setValue(true);
				}
			} else {
				firstApproverLevel?.get(controlKey)?.setValue(false);
				firstApproverLevel?.get(controlKey)?.disable();
			}
		} else {
			const inchargeLevelsLength = this.inchargeLevels.controls.length - 1;
			const lastInchargeLevel = this.inchargeLevels.controls?.[inchargeLevelsLength];
			if (!!enabled) {
				lastInchargeLevel.get(controlKey)?.enable();
				if (setEnabled) {
					lastInchargeLevel.get(controlKey)?.setValue(true);
				}
			} else {
				lastInchargeLevel.get(controlKey)?.setValue(false);
				lastInchargeLevel.get(controlKey)?.disable();
			}
		}
	}

	availableForJobSeekerUpdated(): void {
		// inChargeCheckBoxUpdated will handle the changes...
		this.inChargeCheckBoxUpdated();
	}

	canConfirmCheckboxUpdated(index?: number): void {
		this.validateForm();
		this.getCanConfirm(this.form?.getRawValue());
		if (index !== undefined && index >= 0) {
			const canShowApprover =
				this.form?.value?.levels?.[index]?.recruiterCanConfirm ||
				this.form?.value?.levels?.[index]?.hiringManagerCanConfirm ||
				this.form?.value?.levels?.[index]?.agencyCanConfirm ||
				this.form?.value?.levels?.[index]?.candidateCanConfirm ||
				this.form?.value?.levels?.[index]?.officerCanConfirm;

			if (!canShowApprover) {
				(this.form?.controls.levels as FormArray).controls?.[index].patchValue({
					approvers_custom_email_enabled: false,
					reject_custom_email: null,
					approve_custom_email: null,
				});

				this.ref.detectChanges();
			}
		}
	}

	documentFileCheckboxUpdated(event: { event: { control: FormControl } }): void {
		const ducumentUploadControl = this.form?.get('document_upload');
		if (event.event?.control?.value) {
			ducumentUploadControl?.addValidators(Validators.required);
			this.documentFileUpload.answer = [''];
			ducumentUploadControl?.setValue('');
		} else {
			ducumentUploadControl?.removeValidators(Validators.required);
		}
		ducumentUploadControl?.updateValueAndValidity();
		this.allowedUploadTypesChanged();
	}

	getInchargeLevels(): InchargeLevels[] {
		const inchargeLevelsValue = this.form?.getRawValue()?.inchargeLevels;
		const inchargeLevels: InchargeLevels[] = [];
		inchargeLevelsValue.forEach((levelItem: any, index: number) => {
			const level: InchargeLevels = {
				order: index + 1,
				incharge_officers: [],
				incharge: [],
			};
			const incharge = level.incharge;

			if (levelItem.uploadFromRecruiter) {
				incharge.push(IN_CHARGE.RECRUITER);
			}
			if (levelItem?.uploadFromHiringManager) {
				incharge.push(IN_CHARGE.HIRING_MANAGER);
			}
			if (levelItem?.uploadFromAgency) {
				incharge.push(IN_CHARGE.AGENCY);
			}
			if (levelItem?.uploadFromCandidate) {
				incharge.push(IN_CHARGE.CANDIDATE);
			}
			if (levelItem?.uploadFromOfficer) {
				incharge.push(IN_CHARGE.OFFICER);
				if (levelItem?.incharge_officers?.length) {
					level.incharge_officers = levelItem?.incharge_officers;
				}
			}
			inchargeLevels.push(level);
		});
		return inchargeLevels;
	}

	hasInchargeCandidateOrIsTwoWayUpload({ inchargeLevels }: { inchargeLevels: InchargeLevels[] }): boolean {
		return (
			(inchargeLevels.length &&
				inchargeLevels.some(inchargeLevel =>
					inchargeLevel.incharge.some(role => role === IN_CHARGE.CANDIDATE),
				)) ||
			this.form?.value?.two_way_upload
		);
	}

	checkifAdditionalInputHasUniqueLabels(): boolean {
		const inputsLabelWithoutDuplication = new Set(
			this.inputLevels.controls.map(control => control.value?.inputLabel?.toLowerCase()),
		);
		return inputsLabelWithoutDuplication.size === this.inputLevels.controls.length;
	}

	submitStageChecklistItemPopup(): void {
		this.form?.markAllAsTouched();
		this.checkReferenceLimits();
		const isApprover = this.getCanConfirm(this.form?.getRawValue());
		if (
			this.selectedInputType === COMPOSITE &&
			!this.form?.value.document &&
			!this.checkifAdditionalInputHasUniqueLabels()
		) {
			this.toastService.showToastMessage({
				message: 'settings.stages_builder.labels_must_be_unique',
				isWarning: true,
			});
			return;
		}
		if (this.form?.value?.inputTypes !== DYNAMIC_DOCUMENT) {
			this.form?.removeControl(this.dynamicDocument.key);
		}
		if (!this.form?.value?.document || !this.form?.value?.two_way_upload) {
			this.form?.removeControl(this.level1Incharge.key);
		}
		const validateFormErrors = this.validateFormErrors();
		if (this.form?.valid && validateFormErrors) {
			const formValue = this.form.getRawValue();
			const isDocument = !!formValue.document;
			const incharge = this.getInchargeLevels();
			if (this.selectedInputType === REFERENCE_CHECK) {
				const last_level = incharge[2];
				if (last_level && !last_level.incharge.includes(IN_CHARGE_REFERENCE)) {
					last_level.incharge.push(IN_CHARGE_REFERENCE);
				}
			}
			if (this.hasInchargeCandidateOrIsTwoWayUpload({ inchargeLevels: incharge })) {
				formValue.available_for_job_seeker = false;
			}
			let roles: string[] = [];
			let emails: string[] = [];
			let customEmailValue: string | null = null;
			let selectedSendByEmailOfficers: string[] = [];
			if (this.canUpdateApprovers) {
				const sendByEmail = formValue[this.sendByEmailValues.key] || [];
				selectedSendByEmailOfficers = formValue.send_by_email_officers
					? formValue.send_by_email_officers
					: null;
				({ roles, emails } = this.stagesBuilderService.splitRolesAndEmails({
					values: sendByEmail,
				}));
				customEmailValue = formValue.send_custom_email_enabled ? formValue.send_by_email_template : null;
			}
			const selectedUnits = this.salaryRangeService.getSelectedUnitsFromFormValue({
				salaryScaleUnitsformGroupValue: formValue.salary_scale_units,
				salaryScaleLevels: this.salaryScaleLevels,
			});
			const formGroupStageChecklistItem = {
				_id: this.itemObject?._id,
				name: formValue.name,
				document: isDocument,
				is_multi_levels_approvers: !!formValue.is_multi_levels_approvers,
				is_multi_levels_incharge: !!formValue.is_multi_levels_incharge,
				two_way_upload: !!formValue.two_way_upload && isDocument,
				available_for_job_seeker: !!formValue.available_for_job_seeker,
				required_field: !!formValue.required_field,
				incharge:
					formValue.document && formValue.two_way_upload
						? [...(formValue.level1_incharge || []), ...(formValue.level2_incharge || [])]
						: undefined,
				can_confirm: isApprover,
				incharge_levels: incharge,
				...(!isDocument && { input_definition: this.getInputDefinition() }),
				selectedProjectLocations: this.selectedProjectLocations,
				exclude_project_locations: !!formValue.exclude_project_locations,
				exclude_candidate_nationalities: !!formValue.exclude_candidate_nationalities,
				exclude_countries_of_residence: !!formValue.exclude_countries_of_residence,
				selectedCandidateNationalities: this.selectedCandidateNationalities,
				selectedCountryOfResidence: this.selectedCountryOfResidence,
				document_upload:
					formValue.document && !formValue.two_way_upload && formValue.document_upload_checked
						? { file_key: formValue.document_upload, checked: formValue.document_upload_checked }
						: undefined,
				level1_incharge: formValue.level1_incharge,
				level2_incharge: formValue.level2_incharge,
				incharge_officers: !!formValue.two_way_upload ? formValue.incharge_officers || [] : [],
				custom_emails: this.prepareCustomEmails(),
				allowed_first_level_approvers: this.getAllowedApproverRolesInFirstLevel(),
				is_exportable: !!formValue.is_exportable,
				salary_scale_units: selectedUnits,
				is_sensitive_data: !!formValue.is_sensitive_data,
				...(this.canUpdateApprovers && {
					send_by_email: {
						send_attachment: !!formValue.send_attachment,
						roles,
						emails,
						custom_email: customEmailValue,
						officer_ids: selectedSendByEmailOfficers,
					},
					[this.sendByEmailValues.key]: formValue[this.sendByEmailValues.key] || [],
				}),
				order: this.itemObject?.order,
				...(this.hasApprovers && this.stagesBuilderService.splitStakeholdersEmailsAndRoles(formValue)),
				request_on_demand: !!formValue.request_on_demand,
				assign_incharge_during_hiring_process: !!formValue.assign_incharge_during_hiring_process,
				...(this.hasApprovers && this.stagesBuilderService.splitStakeholdersEmailsAndRoles(formValue)),
				additional_inputs:
					!formValue?.document && this.selectedInputType === COMPOSITE
						? this.getAdditionalInputDefinitions()
						: [],
				use_as_variable: !!formValue.use_as_variable,
				accepted_upload_types: formValue.accepted_upload_types,
			};
			this.formSubmitted.emit({ checkListItem: formGroupStageChecklistItem });
		}
	}

	checkReferenceLimits(): void {
		if (!this.form) {
			return;
		}
		if (this.selectedInputType === REFERENCE_CHECK) {
			const {
				minimum_number_of_references: minimumReference,
				maximum_number_of_references: maximumReference,
			} = this.form.getRawValue();
			this.showReferenceErrorMessageLimits = minimumReference > maximumReference;
		} else {
			this.showReferenceErrorMessageLimits = false;
		}
	}

	prepareCustomEmails(): CustomEmail[] {
		const customEmail: CustomEmail[] = [];
		const hasIncharge =
			this.hasInchargeRecruiter ||
			this.hasInchargeHiringManager ||
			this.hasInchargeOfficer ||
			this.hasInchargeCandidate;
		if (
			(hasIncharge && (!this.form?.value?.document || !this.form?.value?.two_way_upload)) ||
			(this.form?.value?.document && this.form?.value?.two_way_upload) ||
			this.selectedInputType === REFERENCE_CHECK
		) {
			const emails = [];
			if (
				this.form?.value?.move_next_stage_incharge_custom_email?.length &&
				this.form?.value?.incharge_custom_email_enabled &&
				(((!this.form?.value?.document || !this.form?.value?.two_way_upload) && hasIncharge) ||
					(this.form?.value?.document &&
						this.form?.value?.two_way_upload &&
						this.stagesBuilderService.isInchargeHasValidUsers({
							incharges: this.form?.value?.level1_incharge,
						})))
			) {
				emails.push({ email: this.form?.value?.move_next_stage_incharge_custom_email, level: 1 });
			}
			if (
				this.form?.value?.incharge_level2_custom_email_enabled &&
				this.form?.value?.move_next_stage_incharge_second_Level_custom_email?.length &&
				this.form?.value.two_way_upload &&
				this.form?.value.document &&
				(this.form.value?.level2_incharge?.includes(IN_CHARGE.RECRUITER) ||
					this.form.value?.level2_incharge?.includes(IN_CHARGE.HIRING_MANAGER) ||
					this.form.value?.level2_incharge?.includes(IN_CHARGE.OFFICER) ||
					this.form.value?.level2_incharge?.includes(IN_CHARGE.AGENCY))
			) {
				emails.push({ email: this.form?.value?.move_next_stage_incharge_second_Level_custom_email, level: 2 });
			}
			if (emails.length) {
				customEmail.push({
					action: EMAIL_ACTION.MOVE_TO_NEXT_STAGE,
					send_to: USER_ACTION.INCHARGE,
					email_list: emails,
				});
			}
		}
		if (
			this.form?.value?.incharge_candidate_custom_email_enabled &&
			((this.hasInchargeCandidate && (!this.form?.value?.document || !this.form?.value?.two_way_upload)) ||
				(this.form?.value?.document &&
					this.form?.value?.two_way_upload &&
					this.form?.value.level1_incharge.includes(IN_CHARGE.CANDIDATE) &&
					this.form.value?.move_next_stage_candidate_custom_email?.length) ||
				this.selectedInputType === REFERENCE_CHECK)
		) {
			customEmail.push({
				action: EMAIL_ACTION.MOVE_TO_NEXT_STAGE,
				send_to: USER_ACTION.CANDIDATE,
				email_list: [
					{
						email: this.form.value.move_next_stage_candidate_custom_email,
						level: 1,
					},
				],
			});
		}
		if (
			this.form?.value?.agency_custom_email_enabled &&
			(this.hasInchargeAgency ||
				(this.form?.value?.document &&
					this.form?.value?.two_way_upload &&
					(this.form?.value.level2_incharge.includes(IN_CHARGE.AGENCY) ||
						this.form?.value.level1_incharge.includes(IN_CHARGE.AGENCY)))) &&
			this.form.value.shared_with_agency_custom_email?.length
		) {
			let level = 1;
			if (
				this.form.value?.document &&
				this.form.value?.two_way_upload &&
				this.form.value.level2_incharge.includes(IN_CHARGE.AGENCY)
			) {
				level = 2;
			}
			customEmail.push({
				action: EMAIL_ACTION.SHARE_WITH_AGENCY,
				send_to: USER_ACTION.AGENCY,
				email_list: [
					{
						email: this.form.value.shared_with_agency_custom_email,
						level,
					},
				],
			});
		}
		if (
			this.form?.value?.medical_checkup_cutom_email_enabled &&
			this.form?.value?.inputTypes === DYNAMIC_DOCUMENT &&
			this.form?.value?.is_hospital
		) {
			if (this.form.value?.medical_checkup_hospital_custom_email?.length) {
				customEmail.push({
					action: EMAIL_ACTION.MEDICAL_CHECKUP,
					send_to: USER_ACTION.HOSPITAL,
					email_list: [
						{
							email: this.form.value.medical_checkup_hospital_custom_email,
						},
					],
				});
			}
			if (this.form.value?.medical_checkup_candidate_custom_email?.length) {
				customEmail.push({
					action: EMAIL_ACTION.MEDICAL_CHECKUP,
					send_to: USER_ACTION.CANDIDATE,
					email_list: [
						{
							email: this.form.value.medical_checkup_candidate_custom_email,
						},
					],
				});
			}
		}
		if (
			this.form?.value.two_way_upload &&
			this.form?.value.document &&
			this.form?.value.level2_incharge?.includes(IN_CHARGE.CANDIDATE) &&
			this.form?.value.incharge_candidate_level2_custom_email_enabled
		) {
			customEmail.push({
				action: EMAIL_ACTION.CANDIDATE_INCHARGE_LEVEL_2,
				send_to: USER_ACTION.CANDIDATE,
				email_list: [
					{
						email: this.form.value.incharge_level2_candidate_custom_email,
						level: 2,
					},
				],
			});
		}
		if (
			this.form?.value?.inchargeLevels?.length > 1 &&
			!this.form?.value.two_way_upload &&
			!this.form?.value.document &&
			this.form?.value.checklist_next_incharge_custom_email_enabled &&
			this.form?.value.checklist_next_incharge_custom_email?.length
		) {
			customEmail.push({
				action: EMAIL_ACTION.CHECKLIST_NEXT_INCHARGE,
				send_to: USER_ACTION.INCHARGE,
				email_list: [
					{
						email: this.form?.value.checklist_next_incharge_custom_email,
					},
				],
			});
		}

		const approverEmailsList: { email: string[]; level: number }[] = [];
		const rejectEmailsList: { email: string[]; level: number }[] = [];
		this.form?.value?.levels.forEach((level: any, index: number) => {
			if (level?.approvers_custom_email_enabled) {
				if (level?.approve_custom_email) {
					approverEmailsList.push({
						email: level.approve_custom_email,
						level: index + 1,
					});
				}
				if (level?.reject_custom_email) {
					rejectEmailsList.push({
						email: level.reject_custom_email,
						level: index + 1,
					});
				}
			}
		});
		if (approverEmailsList.length) {
			customEmail.push({
				action: EMAIL_ACTION.SHARE_WITH_APPROVERS,
				send_to: USER_ACTION.APPROVER,
				email_list: approverEmailsList,
			});
		}
		if (rejectEmailsList.length) {
			customEmail.push({
				action: EMAIL_ACTION.REJECTED_CHECK_LIST_ITEM,
				send_to: USER_ACTION.INCHARGE,
				email_list: rejectEmailsList,
			});
		}
		return customEmail;
	}

	isCanApproveRequired(): boolean {
		const isMultiLevelApprovers = !!this.form?.value.is_multi_levels_approvers;
		if (isMultiLevelApprovers) {
			return !this.isApproversLevelsSelected();
		}
		return false;
	}

	isInChargeValid(): boolean {
		const { document, two_way_upload, level1_incharge, level2_incharge } = this.form?.getRawValue?.() ?? {};

		// if we have two way upload checked, then we need it to be exactly two incharge
		if (document && two_way_upload) {
			return !!level1_incharge?.length && !!level2_incharge?.length;
		}
		return true;
	}

	getCanConfirm(checkListItem: any): string[] {
		const canConfirm: any[] = [];
		this.hasApprovers = false;
		checkListItem.levels.forEach((levelItem: any, index: number) => {
			const level: { order: number; officer_approvers: string[]; approvers: string[] } = {
				order: index + 1,
				officer_approvers: [],
				approvers: [],
			};
			const approvers = [];
			if (levelItem.recruiterCanConfirm) {
				approvers.push(IN_CHARGE.RECRUITER);
			}
			if (levelItem.hiringManagerCanConfirm) {
				approvers.push(IN_CHARGE.HIRING_MANAGER);
			}
			if (levelItem.agencyCanConfirm) {
				approvers.push(IN_CHARGE.AGENCY);
			}
			if (levelItem.candidateCanConfirm) {
				approvers.push(IN_CHARGE.CANDIDATE);
			}
			if (approvers?.length) {
				this.hasApprovers = true;
			}
			if (levelItem.officerCanConfirm) {
				approvers.push(IN_CHARGE.OFFICER);
				level.officer_approvers = levelItem.officer_approvers;
				if (level?.officer_approvers?.length) {
					this.hasApprovers = true;
				}
			}
			level.approvers = approvers;
			canConfirm.push(level);
		});

		return canConfirm;
	}

	countriesChanged($event: any, inputKey: string, selectedArrayField: string): void {
		$event.id.forEach((id: string) => {
			const addedProjectLocation = this[inputKey].options?.find((option: any) => {
				return option.key === id;
			});
			if (addedProjectLocation) {
				this[selectedArrayField].push(addedProjectLocation);
			}
		});
		this.syncSelectedCountries($event.id, selectedArrayField);
	}

	selectedCountryCleared(field: string): void {
		this[field] = [];
	}

	syncSelectedCountries(countriesIds: string[], field: string): void {
		this[field].forEach((nationality: any, index: number) => {
			if (countriesIds.indexOf(nationality.key) < 0) {
				this[field].splice(index, 1);
			}
		});
		this[field] = this.uniqueDropdownResult(this[field]);
	}

	uniqueDropdownResult(selectObjects: any[]): any[] {
		return selectObjects.filter(
			(obj: { key: string; value: string }, index: number, arrayItSelf: any[]) =>
				arrayItSelf.findIndex((item: { key: string; value: string }) => item.key === obj.key) === index,
		);
	}

	inputTypeChanged($event: any): void {
		if ($event.id === DYNAMIC_DOCUMENT) {
			this.loadDynamicDocuments();
			this.showCanApprove = true;
		} else {
			this.showCanApprove = false;
		}
		this.changeDynamicDocumentValidation({
			isDynamicDocumentRequired: !!(this.form?.getRawValue()?.inputTypes === DYNAMIC_DOCUMENT),
		});

		if (this.selectedInputType === BAYANATI_GRADE) {
			// reset incharge to be only recruiter
			this.resetCheckboxes();
			this.form?.get(this.uploadFromRecruiter.key)?.setValue(true);
		}
		// If old item is reference check and new item is not reference check, then reset incharge levels
		if (this.selectedInputType === REFERENCE_CHECK && $event.id !== REFERENCE_CHECK) {
			this.resetInchargeLevelsToLevelOne();
		}

		this.selectedInputType = $event.id;
		if (this.selectedInputType === REFERENCE_CHECK) {
			this.prepareReferenceCheckIncharge();
		}
		this.updateMultiInchargeVisibility();
		this.validateForm();
	}

	prepareReferenceCheckIncharge(): void {
		this.resetCheckboxes();
		this.isMultiInchargeShown = true;
		this.inchargeLevels.clear();
		this.addInchargeOfficerInput();
		this.inchargeLevels.push(new FormGroup({}));
		this.addInchargeOfficerInput();
		this.inchargeLevels.push(new FormGroup({}));
		this.addInchargeOfficerInput();
		this.inchargeLevels.push(new FormGroup({}));

		this.form?.controls.inchargeLevelsCounter.patchValue(3);
		this.form?.patchValue({
			[this.isMultiLevelInchargeUsers.key]: true,
			[this.inchargeLevelsCounter.key]: 3,
		});
		this.ref.detectChanges();
		this.enableDisableInchargeLevels();
		this.officersListUpdated();
	}

	loadDynamicDocuments(event?: { data: { term: string } }): void {
		this.dynamicDocumentService
			.getAll({ name: event?.data?.term || '' })
			.subscribe((data: DynamicDocumentsList) => {
				this.dynamicDocument.options = data.docs.map((document, index) => {
					return {
						id: index,
						key: document._id,
						value: document.name,
					};
				});
			});
	}

	sendByEmailValuesChanged($event: { id?: string[]; event?: { id?: string[] } }): void {
		const selectedValues = $event?.event?.id || $event?.id || [];
		this.shouldShowSendByEmailOfficers = Array.isArray(selectedValues)
			? selectedValues.includes(STAKEHOLDERS_USERS_TYPES.OFFICER)
			: false;
	}

	getInputDefinition(): DynamicInput {
		return this.inputBuilderService.formatPayLoad(this.form as FormGroup, null, false, false, this.joiningDates);
	}
	getAdditionalInputDefinitions(): DynamicInput[] {
		return this.inputLevels.controls.map(control => {
			return this.inputBuilderService.formatPayLoad(control as FormGroup);
		});
	}

	officersListUpdated(): void {
		this.stagesBuilderService.assignOfficersDropdownOptions({
			inchargeLevels: this.inchargeLevels,
			inchargeOfficersInputs: this.inchargeOfficersInputs,
			officers: this.officers,
		});
		this.inchargeOfficers = { ...this.inchargeOfficers };
		this.officerApprovers = {
			...this.officerApprovers,
		};
		this.getCanConfirm(this.form?.getRawValue());
	}

	filterAvailableOfficersOptions({ officers }: { officers: string[] }): Option[] {
		return this.dropDownOptions.filter((option: Option) => !officers.includes(option._id));
	}

	fillOfficersDropDownOptions(): Promise<void> {
		return new Promise(resolve => {
			this.filterDuplicatedOfficers();
			this.inchargeOfficers.options = this.dropDownOptions;
			this.officerApprovers = {
				...this.officerApprovers,
				options: this.dropDownOptions,
			};
			resolve();
		});
	}

	filterDuplicatedOfficers(): void {
		this.dropDownOptions = this.stagesBuilderService.removeDuplicatedOptions({ options: this.officers });
	}

	get levels(): FormArray {
		return this.form?.get('levels') as FormArray;
	}

	get inchargeLevels(): FormArray {
		return this.form?.get('inchargeLevels') as FormArray;
	}

	get inputLevels(): FormArray {
		return this.form?.get('additional_inputs') as FormArray;
	}

	levelGroup(index: number): FormGroup {
		return this.levels.controls[index] as FormGroup;
	}

	inchargeLevelGroup(index: number): FormGroup {
		return this.inchargeLevels.controls[index] as FormGroup;
	}

	addLevel(): void {
		this.levels.push(new FormGroup({}));
		this.form?.controls.approversLevelsCounter.patchValue(this.levels.length);
	}

	removeLastLevel(): void {
		this.levels.removeAt(this.levels.length - 1);
		this.form?.controls.approversLevelsCounter.patchValue(this.levels.length);
	}

	multiLevelApproversUpdated(): void {
		if (!this.form?.getRawValue().is_multi_levels_approvers && this.levels.length > 1) {
			while (this.levels.length > 1) {
				this.levels.removeAt(this.levels.length - 1);
			}
			this.approversLevelsCounter.value = 1;
		}
		if (
			this.form?.getRawValue().is_multi_levels_approvers &&
			this.itemObject &&
			this.itemObject?.can_confirm.length > 1
		) {
			this.itemObject?.can_confirm.forEach((_, index) => {
				if (index > 0) {
					this.addLevel();
				}
			});
			this.approversLevelsCounter.value = this.levels.controls.length;
			this.fillFormWithCheckListItem(this.itemObject);
		}
	}

	multiLevelInchargeUpdated({ checked }: { checked: boolean }): void {
		if (!checked && this.inchargeLevels.length > 1) {
			this.resetInchargeLevelsToLevelOne();
		}
		if (checked && this.itemObject && this.itemObject?.incharge_levels?.length > 1) {
			this.refillMultiInchargeLevels();
		}
		this.updateFieldsBasedOnMultiInchargeValue({ checked });
	}

	refillMultiInchargeLevels(): void {
		this.itemObject?.incharge_levels.forEach((_, index) => {
			if (index > 0) {
				this.addInchargeLevel();
			}
		});
		this.inchargeLevelsCounter.value = this.levels.controls.length;
		if (this.itemObject) {
			this.fillFormWithCheckListItem(this.itemObject);
		}
	}

	resetInchargeLevelsToLevelOne(): void {
		while (this.inchargeLevels.length > 1) {
			this.removeLastInchargeOfficerInput();
			this.inchargeLevels.removeAt(1);
		}
		this.inchargeLevelsCounter.value = 1;
	}

	addInchargeLevel(): void {
		this.addInchargeOfficerInput();
		this.inchargeLevels.push(new FormGroup({}));
		this.form?.controls.inchargeLevelsCounter.patchValue(this.inchargeLevels.length);
		this.ref.detectChanges();
		this.enableDisableInchargeLevels();
		this.officersListUpdated();
	}
	addDynamicInput(): void {
		this.inputLevels.push(new FormGroup({}));
		this.form?.controls.dynamicInputLevelsCounter.patchValue(this.inputLevels.length);
		this.ref.detectChanges();
	}

	removeLastDynamicInput(): void {
		this.inputLevels.removeAt(this.inputLevels.length - 1);
		this.form?.controls.dynamicInputLevelsCounter.patchValue(this.inputLevels.length);
		this.ref.detectChanges();
	}

	removeLastInchargeLevel(): void {
		this.removeLastInchargeOfficerInput();
		this.inchargeLevels.removeAt(this.inchargeLevels.length - 1);
		this.form?.controls.inchargeLevelsCounter.patchValue(this.inchargeLevels.length);
		this.ref.detectChanges();
		this.enableDisableInchargeLevels();
		this.officersListUpdated();
	}

	removeLastInchargeOfficerInput(): void {
		this.inchargeOfficersInputs.pop();
	}

	addInchargeOfficerInput(): void {
		this.inchargeOfficersInputs.push({ ...this.inchargeOfficers });
	}

	enableDisableCanApprovers({ key, dependingOnKey }: { key: string; dependingOnKey: string }): void {
		this.levels.controls.forEach(formGroup => {
			if (!formGroup.get(dependingOnKey)?.value) {
				this.form?.get(key)?.enable();
			} else {
				this.form?.get(key)?.setValue(false);
				this.form?.get(key)?.disable();
			}
		});
	}

	level1InchargeChanged(): void {
		const formValue = this.form?.getRawValue();
		this.level2Incharge = {
			...this.level2Incharge,
			options: this.inchargeOptions.filter(
				(option: Option) => !formValue?.[this.level1Incharge.key]?.includes(option._id),
			),
		};

		this.ref.detectChanges();
		this.disableLevel2Approvers();
	}

	level2InchargeChanged(): void {
		const formValue = this.form?.getRawValue();

		this.level1Incharge = {
			...this.level1Incharge,
			options: this.inchargeOptions.filter(
				(option: Option) => !formValue?.[this.level2Incharge.key]?.includes(option._id),
			),
		};

		this.disableLevel2Approvers();
	}

	/**
	 * Disables the level 2 Approvers, as they are not allowed to approve the document in two way upload, except when role-specific rules allow them.
	 */
	disableLevel2Approvers(): void {
		const level2Incharge = this.form?.value?.level2_incharge || [];
		Object.entries(this.approversInputMap).forEach(([role, inputDefinition]) => {
			const isDisabled = level2Incharge.includes(role) && role !== IN_CHARGE.OFFICER;
			this.enableDisableControl(inputDefinition.key, !isDisabled);
		});
		this.ref.detectChanges();
	}

	get hasInchargeRecruiter(): boolean {
		return this.form?.value.inchargeLevels?.some((incharge: InchargeFormModel) => incharge?.uploadFromRecruiter);
	}

	get hasInchargeHiringManager(): boolean {
		return this.form?.value.inchargeLevels?.some(
			(incharge: InchargeFormModel) => incharge?.uploadFromHiringManager,
		);
	}

	get hasInchargeCandidate(): boolean {
		return this.form?.value.inchargeLevels?.some((incharge: InchargeFormModel) => incharge?.uploadFromCandidate);
	}

	get hasInchargeAgency(): boolean {
		return this.form?.value.inchargeLevels?.some((incharge: InchargeFormModel) => incharge?.uploadFromAgency);
	}

	get hasInchargeOfficer(): boolean {
		return this.form?.value.inchargeLevels?.some((incharge: InchargeFormModel) => incharge?.uploadFromOfficer);
	}

	getAllowedApproverRolesInFirstLevel(): string[] {
		const firstLevel = this.levels.at(0) as FormGroup;
		return Object.entries(this.approversInputMap)
			.filter(([_role, inputDef]) => {
				const formControl = firstLevel.get(inputDef.key);
				return !!(formControl && !formControl.disabled);
			})
			.map(([role]) => role);
	}

	allowedUploadTypesChanged(): void {
		const formValue = this.form?.value;
		if (formValue?.[this.documentFileCheckbox.key]) {
			this.assignDefaultTemplateAllowedFiles({
				allowedUploadTypes: formValue?.[this.allowedUploadTypesInput.key],
			});
		}
	}

	assignDefaultTemplateAllowedFiles({ allowedUploadTypes }: { allowedUploadTypes?: string[] }): void {
		this.documentFileUpload = {
			...this.documentFileUpload,
			validations: {
				...this.documentFileUpload.validations,
				isIn: allowedUploadTypes || [],
			},
		};
	}
}
