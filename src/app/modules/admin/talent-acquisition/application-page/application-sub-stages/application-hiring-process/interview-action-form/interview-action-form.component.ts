import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { TimePicker } from '@shared/components/form-inputs/components/time-picker/time-picker';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Admin, AdminsList } from '@shared/models/admin.model';
import { EvaluationForm, EvaluationForms } from '@shared/models/evaluation-forms.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { combineLatest, Observable } from 'rxjs';
import { EvaluationFormService } from 'src/app/modules/admin/evaluation-form/service/evaluation-form.service';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Applicant } from '@shared/models/applicant';
import { Timezone } from '@shared/models/timezones.model';
import {
	InterviewActionFormDetails,
	Interviewer,
	InterviewersListApiResponse,
	InterviewGETModel,
	SuggestedDate,
	InterviewerSuggestedDatesItem,
} from '@shared/models/interview.model';
import { TranslateService } from '@ngx-translate/core';
import { dateToTimeZoneUTC, fromNgbDateToDate, getDateString } from '@shared/utilities/dates';
import { NgbActiveModal, NgbDate, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Evaluation } from '@shared/models/evaluation.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { populateDropDownItems } from '@shared/utilities/drop-down-items';
import { LocationsService } from 'src/app/modules/admin/dropdown-values/locations/locations.service';
import { LocationList } from '@shared/models/locations.model';
import { TimezonesService } from '@shared/services/timezones/timezones.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { DynamicInput, Option, SearchEvent, SelectedDate, SelectedDates } from '@shared/models/dynamic-input.model';
import { ADMIN_ROLES, FIXED_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { InterviewListHistoryModalComponent } from './interview-list-history-modal/interview-list-history-modal.component';
import { Stage } from '@shared/models/stages.model';
import { TIME_ZONES, SVG_PATH } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { objectDeepCopy } from '@shared/utilities/object';
import {
	INTERVIEW_CHANNEL,
	INTERVIEW_DURATIONS_CUSTOM,
	INTERVIEW_TIME_TYPE,
	MEETING_LINK_SOURCE,
	MEETING_LINK_TYPES,
	RESCHEDULE_INTERVIEW_STATUS,
} from '@shared/constants/stages';
import { AcceptRejectInterviewModalComponent } from '@v2/applicant-v2/applicant-actions/components/action-modals/accept-reject-interview-modal/accept-reject-interview-modal.component';
import { RescheduleInterviewRequestModalComponent } from './reschedule-interview-request-modal/reschedule-interview-request-modal.component';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { InterviewService } from '../../../../services/interview.service';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { UserGroup } from '@shared/models/user.model';
import { URL_REGEX } from '@shared/constants/regex';
import { EXTRA_FIELD_GROUP } from '@shared/constants/extra-fields';
import { ExtraFieldsService } from '@v2/extra-fields-v2/services/extra-fields.service';
import { INTERVIEW_GROUP_TYPE } from '@shared/constants/interviews';

@Component({
	selector: 'hyr-interview-action-form',
	templateUrl: './interview-action-form.component.html',
	styleUrls: ['./interview-action-form.component.scss'],
})
export class InterviewActionComponent implements OnInit, OnChanges {
	@Input() application!: Applicant;
	@Input() stageToView: Stage | undefined;
	@Input() activeInterview: InterviewGETModel | undefined;
	@Input() interviewsHistory: InterviewGETModel[] = [];
	@Input() interviewForm: FormGroup = new FormGroup({});
	@Input() editMode = false;
	@Input() interviewFormSubmitted = false;
	@Input() selectedDates: SelectedDates = {};
	@Input() evaluationResults: Evaluation[] = [];
	@Input() jobPost!: JobPostGETModel;
	@Input() bulkInterview = false;
	@Input() fullWidth = false;
	@Input() editableMode = true;
	@Input() isLoading = false;
	@Input() submitInterviewSlots!: ({ interviewData }: { interviewData: InterviewActionFormDetails }) => void;
	@Output() refreshApplicant: EventEmitter<void> = new EventEmitter();
	@Output() rescheduleInterviewRequested = new EventEmitter();
	@Output() viewInterviewersCalendarClicked = new EventEmitter();
	RESCHEDULE_INTERVIEW_STATUS = RESCHEDULE_INTERVIEW_STATUS;
	interviewersForActiveInterview: Interviewer[] = [];
	modal: NgbActiveModal;
	INTERVIEW_DURATIONS_CUSTOM = INTERVIEW_DURATIONS_CUSTOM;
	interviewDurations: any = [15, 30, 45, 60, INTERVIEW_DURATIONS_CUSTOM];
	adminsList!: InterviewersListApiResponse;
	evaluationFormsList!: EvaluationForms;
	interviewersDropdown!: Dropdown;
	interviewChannel!: InputBase<string | boolean>;
	evaluationFormsDropdown!: Dropdown<{}>;
	interviewId!: InputBase<string>;
	interviewPassCode!: InputBase<string>;
	interviewTimeType = Object.values(INTERVIEW_TIME_TYPE);
	INTERVIEW_TIME_TYPE = INTERVIEW_TIME_TYPE;
	date!: Datepicker;
	time!: TimePicker;
	toTime!: TimePicker;
	toDate!: Datepicker;
	timeZoneDropdown!: Dropdown<{}>;
	interviewTabInitialized = false;
	customDuration!: TextBox<string>;
	INTERVIEW_CHANNEL = INTERVIEW_CHANNEL;
	fullNamePipe: FullNamePipe;
	lastSelectedDate!: SelectedDate | null;
	timeSlotSchema = new TimePicker({
		key: 'time',
		label: '',
		placeholder: '',
		validation: { required: true },
		config: {
			hideToLabel: true,
			meridian: true,
			spinners: false,
		},
	});
	fromNgbDateToDate = fromNgbDateToDate;
	expandedDates: string[] = [];
	selectedInterview: InterviewGETModel | null = null;
	interviewsModalReference: any;
	minDate!: { year: number; month: number; day: number };
	formPrepared = false;
	meetingLinkType!: Radio;
	locationDropdown!: Dropdown;
	locationList!: LocationList;
	timezones: Timezone[] = [];
	TIME_ZONES = TIME_ZONES;
	localizedDatePipe: LocalizedDatePipe;
	websiteSettings!: WebsiteSettings;
	MEETING_LINK_SOURCE = MEETING_LINK_SOURCE;
	selectedInterviewees = 0;
	microsoftSettingsEnabled = false;
	language = '';
	meetingLinkSource: DynamicInput = {
		key: 'meetingLinkSource',
		label: 'talent_acquisition.meeting_link_source',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		config: {
			radioListClasses: 'flex-row',
			radioStyle: 'containerBackground',
		},
		validations: {
			exists: true,
		},
		options: [
			{
				_id: MEETING_LINK_SOURCE.MANUAL,
				option: MEETING_LINK_SOURCE.MANUAL,
				label: `talent_acquisition.${MEETING_LINK_SOURCE.MANUAL.toLowerCase()}`,
			},
			{
				_id: MEETING_LINK_SOURCE.GENERATED,
				option: MEETING_LINK_SOURCE.GENERATED,
				label: `talent_acquisition.${MEETING_LINK_SOURCE.GENERATED.toLowerCase()}`,
			},
		],
		value: MEETING_LINK_SOURCE.MANUAL,
	};
	evaluationFormsFormGroup = new FormGroup({});
	evaluationFormOptions: Option[] = [];
	evaluationFormInputs: DynamicInput[] = [];
	interviewListenersFormInputs: DynamicInput[] = [];
	selectedInterviewersObject: (Interviewer | InterviewerSuggestedDatesItem)[] = [];
	interviewersLabels: string[] = [];
	suggestedDates?: SuggestedDate;
	candidateSuggestedDates?: SuggestedDate;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.bulk_interview',
		submitLabel: 'others.ok',
		closeLabel: 'others.cancel',
	};
	isRefillEvaluationEnabled = false;
	approvers: DynamicInput = {
		key: 'approvers',
		label: 'talent_acquisition.approvers',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		config: {
			multiple: true,
		},
	};
	INTERVIEW_GROUP_TYPE = INTERVIEW_GROUP_TYPE;
	canDoActionOnJobApplication = false;
	isHiringManagerHasViewOnly = false;
	isShowMeetingLinkSourceType = false;
	isShowGeneratedHint = false;
	interviewAdditionalInputs: DynamicInput[] = [];

	constructor(
		public activeModal: NgbActiveModal,
		private usersService: UsersService,
		private evaluationFormsService: EvaluationFormService,
		private inputsGeneratorService: InputsGeneratorService,
		public translateService: TranslateService,
		private fb: FormBuilder,
		private modalService: NgbModal,
		private locationsService: LocationsService,
		private timezonesService: TimezonesService,
		private toastService: ToastService,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private interviewService: InterviewService,
		private talentAcquisitionService: TalentAcquisitionService,
		private extraFieldsService: ExtraFieldsService,
	) {
		this.fullNamePipe = new FullNamePipe();
		this.localizedDatePipe = new LocalizedDatePipe(translateService);
		this.modal = activeModal;
	}

	ngOnInit(): void {
		const today = new Date();
		this.language = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.minDate = { year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() };
		this.showInterviewSetup();
		this.loadWebsiteSettings();
		this.initRoles();
		this.loadInterviewExtraFields();
	}

	initRoles() {
		this.canDoActionOnJobApplication = this.currentUserService.canDoActionOnJobApplication();
		this.isHiringManagerHasViewOnly =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_VIEW_JOB_APPLICATION) &&
			!(
				this.currentUserService.isSuperAdmin() ||
				this.currentUserService.isSiteEmployer() ||
				this.currentUserService.isRecruiter() ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS)
			);
	}

	canRecruiterAcceptInterview(): boolean {
		// this option is available to the super admin or recruiter if and only if the technical settings (can_recruiter_accept_interview) is enabled
		return (
			this.websiteSettings.can_recruiter_accept_interview &&
			(this.currentUserService.isSuperAdmin() ||
				this.currentUserService.isRecruiter() ||
				this.currentUserService.isSiteEmployer())
		);
	}

	doActionOnInterview(): void {
		const modalReference = this.modalService.open(AcceptRejectInterviewModalComponent, {
			size: 'lg',
			centered: true,
		});
		modalReference.componentInstance.modalHeader = this.translateService.instant(
			'job_seeker.accept_reject_interview_title',
		);
		modalReference.componentInstance.jobApplication = this.application;
		modalReference.result.then(
			(data: boolean) => {
				if (data) {
					this.refreshApplicant.emit();
				}
			},
			() => {},
		);
	}
	initializeSuggestedDate(): void {
		this.suggestedDates = {
			dates: [],
			by: '',
			timezone: '',
			stage: '',
			_id: '',
		};
	}

	loadWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.isRefillEvaluationEnabled = this.websiteSettings.evaluation_form_refill_enabled;
		this.microsoftSettingsEnabled = this.websiteSettings.microsoft_settings?.enabled;
		if (this.websiteSettings.interview_evaluation_approval_enabled) {
			this.loadApprovers();
		}
	}

	loadApprovers(): void {
		this.usersService
			.getAdminWithRole(FIXED_ROLES_KEYS.INTERVIEWER, [{ name: 'status', value: 'active' }])
			.subscribe((adminsList: AdminsList) => {
				this.approvers = {
					...this.approvers,
					options: adminsList.docs.map((admin: Admin) => {
						return {
							_id: admin._id,
							option: admin.full_name,
						};
					}),
				};
			});
	}

	loadApproversWithGroups(): void {
		this.usersService
			.getAdminWithRoleWithGroups({
				role: FIXED_ROLES_KEYS.INTERVIEWER,
				params: { status: 'active' },
				isHiringManagerGroupEnabled: this.websiteSettings?.allow_hiring_managers_group_as_interviewers,
				jobPost: this.jobPost,
			})
			.subscribe((adminsList: { docs: UserGroup[] }) => {
				this.approvers = {
					...this.approvers,
					options: adminsList.docs.map(admin => {
						return {
							_id: admin._id,
							option: admin.name ?? '',
						};
					}),
				};
			});
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.editMode?.currentValue) {
			if (this.editMode && !this.formPrepared) {
				this.showInterviewSetup();
			} else if (this.editMode && this.formPrepared) {
				this.resetInterviewForm();
			}
		}
		if (simpleChanges.activeInterview && this.activeInterview) {
			this.interviewersForActiveInterview = this.activeInterview?.interviewers || [];
		}
		if (this.application && (simpleChanges.application || (this.stageToView && simpleChanges.stageToView))) {
			// fixes the case where 2 interview stages are after each other
			this.showInterviewSetup();
			this.initializeSuggestedDate();
			const currentStageId = this.editableMode
				? this.application.current_stage.stage?._id
				: this.stageToView?._id;
			if (currentStageId) {
				this.loadCandidateSuggestedDatesCurrentStage(currentStageId);
			}
			/* This function itrates in reverse to look for nearest profile share stage without any interview between them,
			 in order to use the profile share suggested dates */
			let foundCurrentStage = false;
			if (this.application.job_post) {
				for (let i = this.jobPost.stages_clone.length - 1; i >= 0; i--) {
					const item = this.jobPost?.stages_clone[i];
					if (!foundCurrentStage && currentStageId === item?._id) {
						foundCurrentStage = true;
					} else if (foundCurrentStage && item?.actions?.[0]?.name === 'Interview') {
						break;
					} else if (foundCurrentStage && item?.actions?.[0]?.name === 'profile_approval') {
						this.suggestedDates = this.application.interview_suggested_dates.find(
							date => date.stage === item._id,
						);
						break;
					}
				}
			}
		}
	}

	// to load dates he requested from reschecule interview requests
	loadCandidateSuggestedDatesCurrentStage(currentStageId: string): void {
		this.candidateSuggestedDates = this.application.interview_suggested_dates.find(dates => {
			return dates.stage === currentStageId;
		});
	}

	resetInterviewForm(): void {
		this.interviewForm.reset();
		// if the interview form is visible & the form is already created reload all interviewers
		this.loadInterviewers().subscribe(data => {
			this.interviewersDropdown.options = populateDropDownItems(data.docs);
		});
		this.setInterviewFormDefaultValues();
	}

	loadTimeZones(): Observable<Timezone[]> {
		return this.timezonesService.loadTimeZones();
	}

	showInterviewSetup(): void {
		// load timezones...
		// if we do not have any interview, then show setup interview form
		combineLatest([
			this.loadInterviewers(),
			this.loadEvaluationForms(),
			this.loadLocations(),
			this.loadTimeZones(),
		]).subscribe(([adminsList, evaluationFormsList, locationList, timezones]) => {
			this.adminsList = adminsList;
			this.evaluationFormsList = evaluationFormsList;
			this.evaluationFormOptions = this.evaluationFormsList.docs?.map((form: EvaluationForm) => {
				return {
					_id: form._id,
					option: form.name,
				};
			});
			this.locationList = locationList;
			this.timezones = timezones;
			this.prepareInterViewForm();
			this.formPrepared = true;
		});
	}

	setInterviewFormDefaultValues(): void {
		// since the initial value for interview channel is online, remove the address input if it exists
		if (this.interviewForm.get('locationDropdown')) {
			this.interviewForm.removeControl('locationDropdown');
		}
		// add the controls that are not in the form
		if (!this.interviewForm.get('date') && !this.interviewForm.get('time')) {
			this.interviewTimeTypeClicked({
				srcElement: {
					value: INTERVIEW_TIME_TYPE.FIXED,
				},
			});
		}
		if (
			!this.interviewForm.get('interviewId') &&
			!this.interviewForm.get('meetingLinkType') &&
			!this.interviewForm.get('interviewPassCode')
		) {
			this.interviewForm.addControl(
				this.interviewId.key,
				this.inputsGeneratorService.generateFormControl(this.interviewId),
			);
			this.interviewForm.addControl(
				this.interviewPassCode.key,
				this.inputsGeneratorService.generateFormControl(this.interviewPassCode),
			);
			this.interviewForm.addControl(
				this.meetingLinkType.key,
				this.inputsGeneratorService.generateFormControl(this.meetingLinkType),
			);
		}
		this.interviewForm?.get('interviewTimeType')?.setValue(INTERVIEW_TIME_TYPE.FIXED);
		this.interviewForm?.get('interviewChannel')?.setValue(INTERVIEW_CHANNEL.ONLINE);
	}

	prepareInterViewForm(): void {
		this.interviewTabInitialized = true;
		this.loadApproversWithGroups();
		this.interviewersDropdown = new Dropdown({
			key: 'interviewers',
			label: 'talent_acquisition.interviewers',
			placeholder: 'others.select',
			config: {
				multiple: true,
				isSearchable: true,
				isDisabled: !this.editableMode || this.isHiringManagerHasViewOnly,
			},
			validation: {
				required: true,
			},
			options: this.adminsList?.docs?.map(data =>
				this.talentAcquisitionService.formatInterviewerOption({ interviewer: data }),
			),
		});
		this.interviewChannel = new Radio({
			key: 'interviewChannel',
			value: INTERVIEW_CHANNEL.ONLINE,
			label: 'talent_acquisition.interview_channel.',
			config: {
				hideTopLabel: true,
				isDisabled: !this.editableMode || this.isHiringManagerHasViewOnly,
				values: [
					{ value: INTERVIEW_CHANNEL.ONLINE, label: 'online_interview' },
					{ value: INTERVIEW_CHANNEL.FACE_TO_FACE, label: 'face_to_face_interview' },
					{ value: INTERVIEW_CHANNEL.TELEPHONIC, label: 'telephonic' },
				],
				radioStyle: 'containerBackground',
			},
			validation: { required: true },
		});
		this.interviewId = new TextBox({
			key: 'interviewId',
			label: 'talent_acquisition.interview_link',
			placeholder: 'others.enter_v2',
			validation: {
				required: true,
				pattern: URL_REGEX,
				max: 2000,
			},
			config: {
				custom_error_msg: [''],
				isDisabled: !this.editableMode || this.isHiringManagerHasViewOnly,
			},
		});
		this.interviewPassCode = new TextBox({
			key: 'interviewPassCode',
			placeholder: 'others.enter_v2',
			label: 'talent_acquisition.interview_pass_code',
			config: {
				isReadOnly: this.isHiringManagerHasViewOnly,
			},
		});
		this.evaluationFormsDropdown = new Dropdown({
			key: 'evaluationForms',
			label: 'talent_acquisition.evaluation_form',
			validation: {
				required: true,
			},
			config: {
				isDisabled: !this.editableMode || this.isHiringManagerHasViewOnly,
				isSearchable: true,
			},
			options: this.evaluationFormsList.docs.map((evaluationFrom, index) => {
				return {
					id: index,
					key: evaluationFrom._id,
					value: evaluationFrom.name,
				};
			}),
		});
		this.date = new Datepicker({
			key: 'date',
			value: this.minDate as any,
			label: this.bulkInterview ? 'talent_acquisition.start_date' : 'talent_acquisition.date',
			placeholder: '',
			validation: { required: true, min: this.minDate },
			config: {
				isDisabled: !this.editableMode || this.isHiringManagerHasViewOnly,
			},
		});
		this.toDate = new Datepicker({
			key: 'toDate',
			value: this.minDate as any,
			label: 'talent_acquisition.end_date',
			placeholder: '',
			validation: { required: true, min: this.minDate },
			config: {
				isDisabled: !this.editableMode || this.isHiringManagerHasViewOnly,
			},
		});
		this.time = new TimePicker({
			key: 'time',
			label: this.bulkInterview ? 'talent_acquisition.start_time' : 'talent_acquisition.time',
			validation: { required: true },
			config: {
				meridian: true,
				spinners: false,
				isDisabled: !this.editableMode || this.isHiringManagerHasViewOnly,
			},
		});

		this.toTime = new TimePicker({
			key: 'toTime',
			label: 'talent_acquisition.end_time',
			validation: { required: true },
			config: {
				meridian: true,
				spinners: false,
				isDisabled: !this.editableMode || this.isHiringManagerHasViewOnly,
			},
		});

		this.timeZoneDropdown = new Dropdown({
			key: 'timeZone',
			label: 'talent_acquisition.time_zone',
			placeholder: 'others.select',
			validation: {
				required: true,
			},
			options: this.timezones.map((timezone, index) => {
				return {
					id: index,
					key: timezone.name,
					value: this.translateService.instant(`interview.timezone.${timezone.name}`),
				};
			}),
			config: {
				isDisabled: !this.editableMode || this.isHiringManagerHasViewOnly,
			},
		});
		this.customDuration = new TextBox({
			key: 'customDuration',
			label: 'talent_acquisition.custom_duration',
			value: '',
			type: 'number',
			validation: {
				required: true,
				min: 15,
			},
			config: {
				isDisabled: !this.editableMode || this.isHiringManagerHasViewOnly,
			},
		});
		this.meetingLinkType = new Radio({
			key: 'meetingLinkType',
			label: '',
			config: {
				isDisabled: !this.editableMode || this.isHiringManagerHasViewOnly,
				hideTopLabel: true,
				values: [
					{
						value: MEETING_LINK_TYPES.ZOOM,
						label: '',
						classes: 'mr-2',
						imageClasses: 'img-sm',
						imageSrc: SVG_PATH.ZOOM,
					},
					{
						value: MEETING_LINK_TYPES.MICROSOFT_TEAMS,
						label: '',
						classes: 'mr-2',
						imageClasses: 'img-sm',
						imageSrc: SVG_PATH.MICROSOFT_TEAMS,
					},
					{
						value: MEETING_LINK_TYPES.GOOGLE_MEET,
						label: '',
						classes: 'mr-2',
						imageClasses: 'img-sm',
						imageSrc: SVG_PATH.GOOGLE_MEET,
					},
					{
						value: MEETING_LINK_TYPES.WEBEX,
						label: '',
						classes: 'mr-2',
						imageClasses: 'img-sm',
						imageSrc: SVG_PATH.WEBEX,
					},
					{
						value: MEETING_LINK_TYPES.OTHER,
						label: 'talent_acquisition.other',
					},
				],
				radioStyle: 'individualBackground',
			},
			validation: { required: true },
		});
		this.locationDropdown = new Dropdown({
			key: 'locationDropdown',
			label: 'talent_acquisition.location',
			placeholder: 'others.select',
			validation: {
				required: true,
			},
			config: {
				isDisabled: !this.editableMode || this.isHiringManagerHasViewOnly,
				isSearchable: true,
			},
			options: populateDropDownItems(this.locationList.docs),
		});
		this.interviewForm.addControl(
			this.interviewersDropdown.key,
			this.inputsGeneratorService.generateFormControl(this.interviewersDropdown),
		);
		this.interviewForm.addControl(
			this.interviewChannel.key,
			this.inputsGeneratorService.generateFormControl(this.interviewChannel),
		);
		this.interviewForm.addControl(
			this.interviewId.key,
			this.inputsGeneratorService.generateFormControl(this.interviewId),
		);
		this.interviewForm.addControl(
			this.interviewPassCode.key,
			this.inputsGeneratorService.generateFormControl(this.interviewPassCode),
		);
		this.interviewForm.addControl('interviewDuration', new FormControl(''));
		this.interviewForm.addControl(
			this.meetingLinkType.key,
			this.inputsGeneratorService.generateFormControl(this.meetingLinkType),
		);
		// simulate selecting fixed time interview
		this.interviewForm.addControl('interviewTimeType', new FormControl(INTERVIEW_TIME_TYPE.FIXED));
		this.interviewTimeTypeClicked({
			srcElement: {
				value: INTERVIEW_TIME_TYPE.FIXED,
			},
		});
		this.interviewForm.addControl('evaluationForms', this.evaluationFormsFormGroup);
		this.interviewForm.addControl('additional_information', new FormGroup({}));
		this.setInterviewTimeZoneDefaultValue();
	}

	get evaluationFromGroup(): FormGroup {
		return this.interviewForm.get('evaluationForms') as FormGroup;
	}

	setInterviewTimeZoneDefaultValue(): void {
		this.timeZoneDropdown.value = this.timezonesService.getUserTimeZone(this.timezones);
	}

	loadInterviewers(term = ''): Observable<any> {
		return this.usersService.getAdminWithRoleWithGroups({
			role: FIXED_ROLES.interviewer.key,
			params: { term, status: 'active' },
		});
	}

	loadEvaluationForms(params = {}): Observable<EvaluationForms> {
		return this.evaluationFormsService.getAll(params);
	}

	searchEvaluationForms(event: any): void {
		this.loadEvaluationForms({ name: event?.data?.term }).subscribe((evaluationFormsList: EvaluationForms) => {
			this.evaluationFormsList = evaluationFormsList;
			const options: { key: string; id: number; value: string }[] = this.evaluationFormsList.docs.map(
				(evaluationFrom: any, index: number) => {
					return {
						id: index,
						key: evaluationFrom._id,
						value: evaluationFrom.name,
					};
				},
			);
			event.input.options?.splice(0, this.evaluationFormsDropdown.options?.length, ...options);
		});
	}

	approversDropdownSearch(event: SearchEvent): void {
		this.searchApprovers(event.input, event.data?.term);
	}

	approversDropdownCleared(event: { event: { input: InputBase } }): void {
		this.searchApprovers(event.event.input);
	}

	searchApprovers(input: InputBase, term: string = ''): void {
		const params = [
			{ name: 'status', value: 'active' },
			{ name: 'name', value: term },
		];
		this.usersService.getAdminWithRole(FIXED_ROLES_KEYS.INTERVIEWER, params).subscribe((adminsList: AdminsList) => {
			input.options = adminsList.docs.map((admin: Admin, index: number) => {
				return {
					id: index,
					key: admin._id,
					value: admin.full_name,
				};
			});
		});
	}

	interviewTimeTypeClicked($event: any): void {
		if ($event.srcElement.value === INTERVIEW_TIME_TYPE.FIXED) {
			// here we have to add some inputs for fix time interview
			this.interviewForm.addControl(this.date.key, this.inputsGeneratorService.generateFormControl(this.date));
			this.interviewForm.addControl(
				this.timeZoneDropdown.key,
				this.inputsGeneratorService.generateFormControl(this.timeZoneDropdown),
			);
			this.interviewForm.addControl(this.time.key, this.inputsGeneratorService.generateFormControl(this.time));
			if (this.bulkInterview) {
				this.interviewForm.addControl(
					this.toTime.key,
					this.inputsGeneratorService.generateFormControl(this.toTime),
				);
				this.interviewForm.addControl(
					this.toDate.key,
					this.inputsGeneratorService.generateFormControl(this.toDate),
				);
			}
		} else {
			this.interviewForm.removeControl(this.date.key);
			this.interviewForm.removeControl(this.time.key);
			if (this.bulkInterview) {
				this.interviewForm.removeControl(this.toTime.key);
				this.interviewForm.removeControl(this.toDate.key);
			}
		}
	}

	interviewChannelUpdated($event: any): void {
		this.interviewService.updateInterviewTypeRelatedFormControls({
			interviewId: this.interviewId,
			interviewPassCode: this.interviewPassCode,
			meetingLinkType: this.meetingLinkType,
			locationDropdown: this.locationDropdown,
			meetingLinkSource: this.meetingLinkSource,
			interviewForm: this.interviewForm,
			interviewTypeValue: $event.value,
		});
	}
	interviewDurationsClicked($event: any): void {
		if ($event.srcElement?.value === this.INTERVIEW_DURATIONS_CUSTOM) {
			// here we need to custom duration input
			this.interviewForm.addControl(
				this.customDuration.key,
				this.inputsGeneratorService.generateFormControl(this.customDuration),
			);
		} else {
			// here we need to remove customDuration input if it exist
			this.interviewForm.removeControl(this.customDuration.key);
		}
	}

	onDateSelection(date: NgbDate): void {
		const dateString = getDateString(date);
		const lastSelectedDateString = this.lastSelectedDate && getDateString(this.lastSelectedDate);
		// unselect if the current selected date get clicked on it
		if (this.selectedDates[dateString] && this.lastSelectedDate && lastSelectedDateString === dateString) {
			this.lastSelectedDate = null;
			const expandId = this.expandedDates.indexOf(dateString);
			if (expandId > -1) {
				this.expandedDates.splice(expandId, 1);
			}
			delete this.selectedDates[dateString];
		} else if (this.selectedDates[dateString]) {
			this.lastSelectedDate = {
				...date,
				equals: date.equals,
				before: date.before,
				after: date.after,
				slots: this.selectedDates[dateString]?.slots || new FormArray([]),
				dateString,
			};
			const expandId = this.expandedDates.indexOf(dateString);
			if (expandId < 0 && dateString) {
				this.expandedDates.push(dateString);
			}
		} else {
			this.selectedDates[dateString] = {
				...date,
				after: date.after,
				before: date.before,
				equals: date.equals,
				slots: this.fb.array([
					new FormGroup({
						time: this.inputsGeneratorService.generateFormControl(this.timeSlotSchema),
					}),
				]),
				dateString,
			};

			this.lastSelectedDate = {
				...date,
				after: date.after,
				before: date.before,
				equals: date.equals,
				slots: this.selectedDates[dateString]?.slots || new FormArray([]),
				dateString,
			};
			const expandId = this.expandedDates.indexOf(dateString);
			if (expandId < 0 && dateString) {
				this.expandedDates.push(dateString);
			}
		}
	}

	isDaySelected(date: any): boolean {
		return !!this.selectedDates[getDateString(date)];
	}

	getSelectedDateFormGroup(selectedDate: SelectedDate): FormArray {
		return selectedDate?.slots.get('slots') as FormArray;
	}

	// just to skip type validation here
	getFromGroup(formGroup: any): FormGroup {
		return formGroup;
	}

	addTimeSlot(dateObject: SelectedDate): void {
		dateObject?.slots.push(
			new FormGroup({
				time: this.inputsGeneratorService.generateFormControl(this.timeSlotSchema),
			}),
		);
	}

	removeTimeSlot(index: number, dateObjectIndex: number): void {
		this.selectedDatesAsAnArray[dateObjectIndex]?.slots.removeAt(index);
	}

	get selectedDatesAsAnArray(): SelectedDate[] {
		return Object.values(this.selectedDates);
	}
	get selectedDatesLength(): number {
		return this.selectedDatesAsAnArray.length;
	}

	selectedDatesTrackByFunction(_: number, item: SelectedDate): string {
		return item.dateString;
	}

	interviewersDropdownCleared(): void {
		this.loadInterviewers().subscribe(data => {
			this.interviewersDropdown.options = populateDropDownItems(data.docs);
		});
	}

	interviewersDropdownSearched(event: any): void {
		this.loadInterviewers(event.data.term).subscribe(data => {
			this.adminsList = data;
			this.interviewersDropdown.options = data?.docs?.map((adminList: Interviewer) =>
				this.talentAcquisitionService.formatInterviewerOption({ interviewer: adminList }),
			);
		});
	}

	evaluationFormDropdownChanged(event: any, index: number): void {
		const currentInterviewers = (this.interviewForm.value.interviewers as string[]) || [];
		this.evaluationFromGroup.addControl(
			`evaluationForm${currentInterviewers[index]}`,
			new FormControl(event.event.id),
		);
	}

	openInterviewersGroupModal({ index }: { index: number }): void {
		this.interviewService.openInterviewersGroupsModal({
			jobPost: this.jobPost,
			interviewersGroup: this.selectedInterviewersObject[index],
			isSubmitted: () => {},
		});
	}

	interviewersDropdownChanged(): void {
		const evaluationFormInput: DynamicInput = {
			key: '',
			label: 'talent_acquisition.evaluation_form',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: this.evaluationFormOptions,
			validations: {
				exists: true,
			},
			config: {
				classes: 'w-100',
			},
		};
		const interviewListener: DynamicInput = {
			key: '',
			label: '',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: {
				hideTopLabel: true,
				classes: 'w-100',
				isSwitch: true,
			},
		};
		const oldSelectedInterviewers = this.evaluationFormInputs.map(input => input.key.replace('evaluationForm', ''));
		const currentInterviewers = (this.interviewForm.value.interviewers as string[]) || [];
		const addedInterviewers = currentInterviewers.filter(id => !oldSelectedInterviewers.includes(id));
		const removedInterviewers = oldSelectedInterviewers.filter(id => !currentInterviewers.includes(id));
		addedInterviewers.forEach(interviewerId => {
			const interviewerObject = this.adminsList.docs?.find(
				interviewer => interviewer._id === interviewerId,
			) as Interviewer;
			this.evaluationFormInputs.push({
				...evaluationFormInput,
				key: `evaluationForm${interviewerId}`,
				label: 'talent_acquisition.evaluation_form',
			});
			this.interviewListenersFormInputs.push({
				...interviewListener,
				key: `listener${interviewerId}`,
				label: 'talent_acquisition.is_listener',
			});

			this.selectedInterviewersObject.push(interviewerObject);
		});

		removedInterviewers.forEach(interviewerId => {
			const inputKey = `evaluationForm${interviewerId}`;
			const listenerInputKey = `listener${interviewerId}`;
			const evaluationFormInputIndex = this.evaluationFormInputs.findIndex(input => input.key === inputKey);
			if (evaluationFormInputIndex !== -1) {
				this.evaluationFormInputs.splice(evaluationFormInputIndex, 1);
				this.interviewersLabels.splice(evaluationFormInputIndex, 1);
				this.selectedInterviewersObject.splice(evaluationFormInputIndex, 1);
				this.interviewListenersFormInputs.splice(evaluationFormInputIndex, 1);
				this.evaluationFormsFormGroup.removeControl(inputKey);
				this.evaluationFormsFormGroup.removeControl(listenerInputKey);
			}
		});
		addedInterviewers.forEach(interviewerId => {
			const interviewerObject = this.interviewersDropdown.options?.find(option => option.key === interviewerId);
			if (interviewerObject && interviewerObject.value) {
				this.interviewersLabels.push(interviewerObject.value);
			}
		});
	}

	interviewListenerChanged($event: any, index: number): void {
		const evaluationFormControl = this.evaluationFormsFormGroup.get(this.evaluationFormInputs[index].key);
		$event.event?.control?.value
			? (evaluationFormControl?.disable(), evaluationFormControl?.patchValue(undefined))
			: (evaluationFormControl?.enable(), evaluationFormControl?.reset());
	}

	loadLocations(name = ''): Observable<LocationList> {
		return this.locationsService.getLocationsList({ name });
	}

	locationsDropdownSearched(event: any): void {
		this.loadLocations(event.data.term).subscribe(data => {
			this.locationDropdown.options = populateDropDownItems(data.docs);
		});
	}

	submit(): void {
		this.isLoading = true;
		this.interviewForm.markAllAsTouched();
		if (
			fromNgbDateToDate(this.interviewForm.value?.date).getTime() >
			fromNgbDateToDate(this.interviewForm.value?.toDate).getTime()
		) {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.ends_date_must_greater_than_start_date'),
				{
					classname: 'bg-danger text-light',
				},
			);
			this.isLoading = false;
			return;
		}
		const startTime = dateToTimeZoneUTC(
			Date.UTC(
				this.interviewForm.value.date.year,
				this.interviewForm.value.date.month - 1,
				this.interviewForm.value.date.day,
				this.interviewForm.value.time.hour,
				this.interviewForm.value.time.minute,
				0,
			),
			this.interviewForm.value.timeZone,
		);
		const endTime = dateToTimeZoneUTC(
			Date.UTC(
				this.interviewForm.value.toDate.year,
				this.interviewForm.value.toDate.month - 1,
				this.interviewForm.value.toDate.day,
				this.interviewForm.value.toTime.hour,
				this.interviewForm.value.toTime.minute,
				0,
			),
			this.interviewForm.value.timeZone,
		);

		if (endTime <= startTime) {
			this.toastService.show(this.translateService.instant('talent_acquisition.end_must_greater_start'), {
				classname: 'bg-danger text-light',
			});
			this.isLoading = false;
			return;
		}
		if (!this.interviewForm.valid) {
			this.isLoading = false;
			return;
		}
		const formValue = objectDeepCopy(this.interviewForm.value);
		formValue.interviewers = this.talentAcquisitionService.getInterviewersPayload({
			formValue,
			selectedInterviewersObject: this.selectedInterviewersObject,
		});
		this.submitInterviewSlots({ interviewData: formValue });
	}

	canShowGeneratedHint() {
		this.isShowGeneratedHint =
			this.interviewForm.value.meetingLinkSource === MEETING_LINK_SOURCE.GENERATED &&
			this.interviewService.isMsteamsIntegrationEnabled({
				isMsteamsEnabled: this.microsoftSettingsEnabled,
				meetingLinkType: this.interviewForm.value.meetingLinkType,
			});
	}

	canShowMeetingLinkSourceType() {
		this.isShowMeetingLinkSourceType = this.interviewService.canShowMeetingLinkSourceType({
			websiteSettings: this.websiteSettings,
			meetingLinkType: this.interviewForm.value.meetingLinkType,
		});
	}

	meetingTypeUpdated(): void {
		this.canShowMeetingLinkSourceType();
		this.canShowGeneratedHint();
		this.interviewService.meetingTypeUpdated({
			websiteSettings: this.websiteSettings,
			interviewForm: this.interviewForm,
			interviewIdKey: this.interviewId.key,
			meetingLinkSourceKey: this.meetingLinkSource.key,
			interviewPassCodeKey: this.interviewPassCode.key,
		});
	}

	openInterviewHistoryModal(): void {
		const modal = this.modalService.open(InterviewListHistoryModalComponent, {
			size: 'xl',
			centered: true,
			scrollable: true,
			windowClass: 'modal-dialog-scrollable',
		});
		modal.componentInstance.interviewsHistory = this.interviewsHistory;
		modal.componentInstance.evaluationResults = this.evaluationResults;
		modal.componentInstance.jobPost = this.jobPost;
		modal.componentInstance.interviewers = this.interviewersForActiveInterview;
		modal.componentInstance.application = this.application;
		modal.componentInstance.currentStage = this.stageToView;
	}

	openRescheduleRequestModal(): void {
		const modal = this.modalService.open(RescheduleInterviewRequestModalComponent, {
			centered: true,
			scrollable: false,
			windowClass: 'modal-dialog-scrollable',
		});
		modal.componentInstance.application = this.application;
		modal.componentInstance.suggestedDates = this.activeInterview?.reschedule_suggestions;
		modal.result.then((result: { accept: boolean; reason?: string }) => {
			this.rescheduleInterviewRequested.emit(result);
		});
	}

	viewCalendar(): void {
		this.viewInterviewersCalendarClicked.emit(this.interviewForm.value.interviewers || []);
	}
	get additionalFormGroup(): FormGroup {
		return this.interviewForm.get('additional_information') as FormGroup;
	}
	loadInterviewExtraFields(): void {
		this.extraFieldsService.getInputs(EXTRA_FIELD_GROUP.INTERVIEW_FORM).subscribe(extraFields => {
			this.interviewAdditionalInputs = extraFields;
		});
	}
}
