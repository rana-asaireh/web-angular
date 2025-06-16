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
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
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
	Interviewer,
	InterviewerPayload,
	interviewerSuggestedDatesList,
	InterviewGETModel,
	SuggestedDate,
	Response,
	InterviewersList,
} from '@shared/models/interview.model';
import { TranslateService } from '@ngx-translate/core';
import { fromNgbDateToDate, generateDateObject, getDateString } from '@shared/utilities/dates';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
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
import { FIXED_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Stage } from '@shared/models/stages.model';
import { SVG_PATH, URL_REGEX } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES, MAX_INPUT_CHARACTERS_LONG_LIMIT } from '@shared/constants/inputs';
import {
	INTERVIEW_CHANNEL,
	INTERVIEW_DURATIONS_CUSTOM,
	INTERVIEW_TIME_TYPE,
	MEETING_LINK_SOURCE,
	MEETING_LINK_TYPES,
	RESCHEDULE_INTERVIEW_STATUS,
} from '@shared/constants/stages';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { RescheduleInterviewRequestModalComponent } from '../reschedule-interview-request-modal/reschedule-interview-request-modal.component';
import { InterviewListHistoryModalComponent } from '../interview-list-history-modal/interview-list-history-modal.component';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { InterviewerSuggestedDatesModalComponent } from '../interviewer-suggested-dates-modal/interviewer-suggested-dates-modal.component';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { INTERVIEWER_SUGGESTED_DATES_REQUEST_STATUS } from '@shared/constants/interviews';
import { InterviewService } from 'src/app/modules/admin/talent-acquisition/services/interview.service';
import { ExtraFieldsService } from '@v2/extra-fields-v2/services/extra-fields.service';
import { ExtraFieldValue } from '@shared/models/extra-field.model';
import { EXTRA_FIELD_GROUP } from '@shared/constants/extra-fields';
import { print } from '@shared/utilities/print';
import { ExtendedInterviewerSuggestedDatesItem } from '@shared/models/user-group.model';

@Component({
	selector: 'hyr-bulk-interview',
	templateUrl: './bulk-interview.component.html',
	styleUrls: ['./bulk-interview.component.scss'],
})
export class BulkInterviewComponent implements OnInit, OnChanges {
	@Input() applicationId = '';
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
	@Input() interviewAdditionalInputs: DynamicInput[] = [];
	@Input() selectedInterviewersObject: any[] = [];
	@Output() selectedInterviewersObjectChange = new EventEmitter();
	@Output() refreshApplicant: EventEmitter<void> = new EventEmitter();
	@Output() rescheduleInterviewRequested = new EventEmitter();
	@Output() viewInterviewersCalendarClicked = new EventEmitter();
	RESCHEDULE_INTERVIEW_STATUS = RESCHEDULE_INTERVIEW_STATUS;
	interviewersForActiveInterview: Interviewer[] = [];
	modal: NgbActiveModal;
	INTERVIEW_DURATIONS_CUSTOM = INTERVIEW_DURATIONS_CUSTOM;
	interviewDurations: any = [15, 30, 45, 60, INTERVIEW_DURATIONS_CUSTOM];
	adminsList!: InterviewersList;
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
	minDate!: { year: number; month: number; day: number };
	formPrepared = false;
	meetingLinkType!: Radio;
	locationDropdown!: Dropdown;
	locationList!: LocationList;
	timezones: Timezone[] = [];
	localizedDatePipe: LocalizedDatePipe;
	websiteSettings!: WebsiteSettings;
	selectedInterviewees = 0;
	microsoftSettingsEnabled = false;
	meetingLinkSource: DynamicInput = {
		key: 'meetingLinkSource',
		label: 'talent_acquisition.meeting_link_source',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		config: {
			radioListClasses: 'flex-row',
			hideTopLabel: true,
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
	interviewerGroupFormInputs: (DynamicInput | undefined)[] = [];
	interviewersLabels: string[] = [];
	suggestedDates?: SuggestedDate;
	candidateSuggestedDates?: SuggestedDate;
	modalSchema!: ModalWrapper;
	approvers: DynamicInput = {
		key: 'approvers',
		label: 'talent_acquisition.approvers',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		config: {
			multiple: true,
		},
	};
	today = new Date();
	calendar = new Datepicker({
		key: 'calendar',
		label: '',
		validation: {
			required: true,
			min: generateDateObject(new Date()),
		},
		config: {
			hideTopLabel: true,
			multiple: true,
			customDatePicker: true,
		},
	});
	calculatedAverageScore = 0;
	scoreFullMark = 5;
	INTERVIEWER_SUGGESTED_DATES_REQUEST_STATUS = INTERVIEWER_SUGGESTED_DATES_REQUEST_STATUS;
	interviewersSuggestedDatesList: interviewerSuggestedDatesList = [];
	selectedInterviewersIds: string[] = [];

	isShowMeetingLinkSourceType = false;
	isShowGeneratedHint = false;
	extraFieldValues: ExtraFieldValue[] = [];
	canRecruiterAcceptInterview = false;
	activeInterviewResponse!: Response | undefined;
	print = print;
	isPrintInterviewDetailsEnabled = false;
	cancelledStatus = RESCHEDULE_INTERVIEW_STATUS.CANCELLED;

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
		private talentAcquisitionService: TalentAcquisitionService,
		private ref: ChangeDetectorRef,
		private interviewService: InterviewService,
		private extraFieldsService: ExtraFieldsService,
	) {
		this.fullNamePipe = new FullNamePipe();
		this.localizedDatePipe = new LocalizedDatePipe(translateService);
		this.modal = activeModal;
	}

	ngOnInit(): void {
		this.minDate = { year: this.today.getFullYear(), month: this.today.getMonth() + 1, day: this.today.getDate() };
		this.loadWebsiteSettings();
		this.showInterviewSetup();
		this.canRecruiterAcceptInterview = this.checkIfRecruiterCanAcceptInterview();
	}

	checkIfRecruiterCanAcceptInterview(): boolean {
		// this option is available to the super admin or recruiter if and only if the technical settings (can_recruiter_accept_interview) is enabled
		return (
			this.websiteSettings.can_recruiter_accept_interview &&
			(this.currentUserService.isSuperAdmin() ||
				this.currentUserService.isSiteEmployer() ||
				this.currentUserService.isRecruiter())
		);
	}
	averageScoreCalculated($event: { score: number; scoreFullMark: number }): void {
		[this.calculatedAverageScore, this.scoreFullMark] = [$event.score, $event.scoreFullMark];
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
		const {
			microsoft_settings,
			enable_print_interview_details,
			interview_evaluation_approval_enabled,
		} = this.websiteSettings;
		this.microsoftSettingsEnabled = microsoft_settings?.enabled;
		if (interview_evaluation_approval_enabled) {
			this.loadApprovers();
		}
		this.isPrintInterviewDetailsEnabled = enable_print_interview_details;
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

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.editMode?.currentValue) {
			if (this.editMode && !this.formPrepared) {
				this.showInterviewSetup();
			} else if (this.editMode && this.formPrepared) {
				this.resetInterviewForm();
			}
			if (this.editMode && this.websiteSettings?.enable_interviewer_suggested_dates) {
				this.patchInterviewersValues();
			}
		}
		if (simpleChanges.activeInterview && this.activeInterview) {
			this.interviewersForActiveInterview = this.activeInterview?.interviewers || [];
			this.activeInterviewResponse = this.activeInterview?.details?.response;
			if (this.activeInterview?.details?.response?.accepted) {
				this.loadExtraFieldValues();
			}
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

	loadExtraFieldValues(): void {
		this.extraFieldsService
			.getValues(this.activeInterview?._id || '', EXTRA_FIELD_GROUP.FACE_TO_FACE_INTERVIEW)
			.subscribe(values => {
				this.extraFieldValues = values;
			});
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
			this.talentAcquisitionService.getInterviewersSuggestedDates({ applicationId: this.applicationId }),
		]).subscribe(([adminsList, evaluationFormsList, locationList, timezones, interviewersSuggestedDatesList]) => {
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
			this.interviewersSuggestedDatesList = interviewersSuggestedDatesList;
			this.assignSelectedInterviewersObject({ data: interviewersSuggestedDatesList });
			this.prepareInterViewForm();
			if (this.websiteSettings.enable_interviewer_suggested_dates) {
				this.prepareInterviewers();
			}
			this.formPrepared = true;
		});
	}

	assignSelectedInterviewersObject({ data }: { data: any }): void {
		this.selectedInterviewersObject = data;
		this.selectedInterviewersObjectChange.emit(data);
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

		this.interviewersDropdown = new Dropdown({
			key: 'interviewers',
			label: 'talent_acquisition.interviewers',
			placeholder: 'others.select',

			config: {
				multiple: true,
				isSearchable: true,
				isDisabled: !this.editableMode,
				isWithCancelSelectedItemConfirmation: true,
				cancelConfirmationMessage: 'talent_acquisition.cancel_interviewer_confirmation_message',
				canClearAll: false,
				currentOption: (this.interviewersSuggestedDatesList as ExtendedInterviewerSuggestedDatesItem[]).map(
					item => {
						return this.talentAcquisitionService.formatInterviewerOption({ interviewer: item });
					},
				),
			},
			validation: {
				required: true,
			},
			options:
				this.adminsList?.docs?.map(admin => {
					return this.talentAcquisitionService.formatInterviewerOption({ interviewer: admin });
				}) || [],
		});
		this.interviewChannel = new Radio({
			key: 'interviewChannel',
			value: INTERVIEW_CHANNEL.ONLINE,
			label: 'talent_acquisition.interview_channel.',
			config: {
				hideTopLabel: true,
				isDisabled: !this.editableMode,
				values: [
					{ value: INTERVIEW_CHANNEL.ONLINE, label: 'online_interview' },
					{ value: INTERVIEW_CHANNEL.FACE_TO_FACE, label: 'face_to_face_interview' },
					{ value: INTERVIEW_CHANNEL.TELEPHONIC, label: 'telephonic' },
				],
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
				max: MAX_INPUT_CHARACTERS_LONG_LIMIT,
			},
			config: {
				isDisabled: !this.editableMode,
			},
		});
		this.interviewPassCode = new TextBox({
			key: 'interviewPassCode',
			label: 'talent_acquisition.interview_pass_code',
			placeholder: 'others.enter_v2',
		});
		this.evaluationFormsDropdown = new Dropdown({
			key: 'evaluationForms',
			label: 'talent_acquisition.evaluation_form',
			validation: {
				required: true,
			},
			config: {
				isDisabled: !this.editableMode,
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
				isDisabled: !this.editableMode,
			},
		});
		this.toDate = new Datepicker({
			key: 'toDate',
			value: this.minDate as any,
			label: 'talent_acquisition.end_date',
			placeholder: '',
			validation: { required: true, min: this.minDate },
			config: {
				isDisabled: !this.editableMode,
			},
		});
		this.time = new TimePicker({
			key: 'time',
			label: this.bulkInterview ? 'talent_acquisition.start_time' : 'talent_acquisition.time',
			validation: { required: true },
			config: {
				meridian: true,
				spinners: false,
				isDisabled: !this.editableMode,
			},
		});

		this.toTime = new TimePicker({
			key: 'toTime',
			label: 'talent_acquisition.end_time',
			validation: { required: true },
			config: {
				meridian: true,
				spinners: false,
				isDisabled: !this.editableMode,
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
				isDisabled: !this.editableMode,
			},
		});
		this.customDuration = new TextBox({
			key: 'customDuration',
			label: 'talent_acquisition.custom_duration',
			value: '',
			type: 'number',
			validation: {
				required: true,
				min: 1,
			},
			config: {
				isDisabled: !this.editableMode,
			},
		});
		this.meetingLinkType = new Radio({
			key: 'meetingLinkType',
			label: '',
			config: {
				isDisabled: !this.editableMode,
				hideTopLabel: true,
				horizontalOn: 'sm',
				withSameSize: true,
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
				isDisabled: !this.editableMode,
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
		this.interviewForm.addControl('interviewDuration', new FormControl('', Validators.required));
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
	prepareInterviewers(): void {
		const evaluationFormInputs: DynamicInput[] = [];
		const interviewListenersFormInputs: DynamicInput[] = [];
		const interviewerGroupFormInputs: (DynamicInput | undefined)[] = [];
		const selectedInterviewersIds: string[] = [];
		const interviewersLabels: string[] = [];

		this.interviewersSuggestedDatesList?.forEach(interviewerSuggestedDatesItem => {
			const interviewerId =
				interviewerSuggestedDatesItem?.interviewer?._id ||
				interviewerSuggestedDatesItem?.interviewer_group?._id ||
				'';
			const labelName =
				interviewerSuggestedDatesItem?.interviewer?.full_name ||
				this.talentAcquisitionService.getInterviewerLabel({ interviewer: interviewerSuggestedDatesItem }) ||
				'';
			selectedInterviewersIds.push(interviewerId);
			interviewersLabels.push(labelName);
			evaluationFormInputs.push(
				this.generateEvaluationFormInput({
					interviewerId,
					isDisabled: interviewerSuggestedDatesItem.listener,
					value: interviewerSuggestedDatesItem.evaluation_form?._id || '',
				}),
			);
			interviewListenersFormInputs.push(
				this.generateInterviewListenerinput({
					interviewerId,
					value: interviewerSuggestedDatesItem.listener,
				}),
			);
			interviewerGroupFormInputs.push(
				this.talentAcquisitionService.generateInterviewersGroupinput({
					interviewerObject: interviewerSuggestedDatesItem,
				}),
			);
		});
		this.evaluationFormInputs = [...evaluationFormInputs];
		this.interviewListenersFormInputs = [...interviewListenersFormInputs];
		this.interviewerGroupFormInputs = [...interviewerGroupFormInputs];
		this.interviewersLabels = [...interviewersLabels];
		this.selectedInterviewersIds = [...selectedInterviewersIds];
		this.patchInterviewersValues();
	}

	patchInterviewersValues(): void {
		this.ref.detectChanges();
		this.interviewForm.patchValue({ interviewers: this.selectedInterviewersIds });
		this.evaluationFormInputs.forEach(input => {
			const evaluationFormControl = this.evaluationFormsFormGroup.get(input?.key);
			if (input.value && evaluationFormControl) {
				evaluationFormControl?.patchValue(input?.value);
			}
		});
		this.interviewListenersFormInputs.forEach(input => {
			const evaluationFormControl = this.evaluationFormsFormGroup.get(input?.key);
			evaluationFormControl?.patchValue(input?.value);
		});
	}

	get evaluationFromGroup(): FormGroup {
		return this.interviewForm.get('evaluationForms') as FormGroup;
	}

	get additionalFormGroup(): FormGroup {
		return this.interviewForm.get('additional_information') as FormGroup;
	}

	setInterviewTimeZoneDefaultValue(): void {
		this.timeZoneDropdown.value = this.timezonesService.getUserTimeZone(this.timezones);
	}

	loadInterviewers(name = ''): Observable<any> {
		const params: { name: string; value: string }[] = [];
		if (name) {
			params.push({ name: 'name', value: name });
		}
		params.push({ name: 'status', value: 'active' });

		return this.usersService.getAdminWithRoleWithGroups(FIXED_ROLES.interviewer.key, {
			term: name,
			status: 'active',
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

	onDateSelection(event: any): void {
		const date = event.date;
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
		this.calendar.config = {
			...this.calendar.config,
			selectedDates: this.selectedDates,
		};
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
			this.interviewersDropdown.options = data.docs.map((interviewer: Admin) =>
				this.talentAcquisitionService.formatInterviewerOption({ interviewer }),
			);
		});
	}

	evaluationFormDropdownChanged(event: any, index: number): void {
		const currentInterviewers = (this.interviewForm.value.interviewers as string[]) || [];
		this.evaluationFromGroup.addControl(
			`evaluationForm${currentInterviewers[index]}`,
			new FormControl(event.event.id),
		);
		if (this.websiteSettings.enable_interviewer_suggested_dates) {
			this.saveSelectedInterviewersDataOnCahnge();
		}
	}

	generateEvaluationFormInput({
		interviewerId,
		isDisabled = false,
		value = '',
	}: {
		interviewerId: string;
		isDisabled?: boolean;
		value?: string;
	}): DynamicInput {
		return {
			key: `evaluationForm${interviewerId}`,
			label: 'talent_acquisition.evaluation_form',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: this.evaluationFormOptions,
			validations: {
				exists: !isDisabled,
			},
			config: {
				classes: 'w-100',
				isDisabled,
				removeControllerOnDestroy: true,
			},
			...(value && { answer: [`${value}`] }),
		};
	}

	generateInterviewListenerinput({
		interviewerId,
		value = false,
	}: {
		interviewerId: string;
		value?: boolean;
	}): DynamicInput {
		return {
			key: `listener${interviewerId}`,
			label: 'talent_acquisition.is_listener',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: {
				hideTopLabel: true,
				classes: 'w-100',
				isSwitch: true,
				removeControllerOnDestroy: true,
			},
			value,
		};
	}

	removeInterviewerFromInterviewerGroup({ value, index }: { value: string[]; index: number }): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.body = this.translateService.instant(
			'interview.are_you_sure_you_want_to_remove',
		);
		const checkboxInput = this.interviewerGroupFormInputs[index] as DynamicInput;
		modalReference.result
			.then(() => {
				this.interviewerGroupFormInputs[index] = {
					...checkboxInput,
					answer: value,
					options: checkboxInput?.options?.filter(option => value.includes(option._id)),
				};
				if (!this.interviewerGroupFormInputs[index]?.options?.length) {
					const interviewerId = checkboxInput.key.replace('group', '');
					this.interviewForm.patchValue({
						interviewers: this.interviewForm?.value?.interviewers?.filter(
							(interviewer: string) => interviewer !== interviewerId,
						),
					});
					this.interviewersDropdownChanged();
					this.interviewersDropdown.options = this.interviewersDropdown.options?.filter(
						option => option.key !== interviewerId,
					);
				} else {
					this.saveSelectedInterviewersDataOnCahnge();
				}
			})
			.catch(() => {
				this.interviewerGroupFormInputs[index] = {
					...checkboxInput,
					answer: checkboxInput.options?.map(({ _id }) => _id),
				};
			});
	}

	interviewersDropdownChanged(): void {
		const oldSelectedInterviewers = this.evaluationFormInputs.map(input => input.key.replace('evaluationForm', ''));
		const currentInterviewers = (this.interviewForm.value.interviewers as string[]) || [];
		const addedInterviewers = currentInterviewers.filter(id => !oldSelectedInterviewers.includes(id));
		const removedInterviewers = oldSelectedInterviewers.filter(id => !currentInterviewers.includes(id));
		addedInterviewers.forEach(interviewerId => {
			const interviewerObject = this.getInterviewerObject({ interviewerId });
			this.evaluationFormInputs.push(this.generateEvaluationFormInput({ interviewerId }));
			this.interviewListenersFormInputs.push(this.generateInterviewListenerinput({ interviewerId }));
			this.selectedInterviewersObject.push(interviewerObject);
			this.interviewerGroupFormInputs.push(
				this.talentAcquisitionService.generateInterviewersGroupinput({ interviewerObject }),
			);
		});

		removedInterviewers.forEach(interviewerId => {
			const inputKey = `evaluationForm${interviewerId}`;
			const listenerInputKey = `listener${interviewerId}`;
			const groupInputKey = `group${interviewerId}`;
			const evaluationFormInputIndex = this.evaluationFormInputs.findIndex(input => input.key === inputKey);

			if (evaluationFormInputIndex !== -1) {
				this.evaluationFormInputs.splice(evaluationFormInputIndex, 1);
				this.interviewersLabels.splice(evaluationFormInputIndex, 1);
				this.interviewerGroupFormInputs.splice(evaluationFormInputIndex, 1);
				this.interviewListenersFormInputs.splice(evaluationFormInputIndex, 1);
				this.selectedInterviewersObject.splice(evaluationFormInputIndex, 1);
				this.evaluationFormsFormGroup.removeControl(inputKey);
				this.evaluationFormsFormGroup.removeControl(listenerInputKey);
				this.evaluationFormsFormGroup.removeControl(groupInputKey);
			}
			this.assignSelectedInterviewersObject({ data: this.selectedInterviewersObject });
		});
		addedInterviewers.forEach(interviewerId => {
			const interviewerObject = this.interviewersDropdown.options?.find(option => option.key === interviewerId);
			if (interviewerObject && interviewerObject.value) {
				this.interviewersLabels.push(interviewerObject.value);
			}
		});
		if (this.websiteSettings.enable_interviewer_suggested_dates) {
			this.saveSelectedInterviewersDataOnCahnge();
		}
	}

	generateInterviewers(): InterviewerPayload[] {
		const interviewers: InterviewerPayload[] = [];
		const formValue = this.interviewForm.value;

		this.selectedInterviewersObject.forEach(selectedInterviewer => {
			const interviewObject = selectedInterviewer?.interviewer_group || selectedInterviewer;
			interviewers.push({
				...(selectedInterviewer?.admins || selectedInterviewer?.interviewer_group
					? {
							interviewer_group: {
								name: interviewObject?.name || '',
								admins:
									formValue?.evaluationForms?.[`group${interviewObject._id}`] ||
									selectedInterviewer.admins ||
									selectedInterviewer?.interviewer_group?.admins,
								_id: selectedInterviewer._id,
							},
					  }
					: { interviewer: selectedInterviewer?.interviewer?._id || selectedInterviewer?._id }),
				evaluation_form: formValue?.evaluationForms?.[`evaluationForm${selectedInterviewer._id}`],
				listener: !!formValue?.evaluationForms?.[`listener${selectedInterviewer._id}`],
			});
		});
		return interviewers;
	}

	getInterviewerObject({ interviewerId }: { interviewerId: string }): any {
		return (
			this.interviewersSuggestedDatesList?.find(
				interviewer => interviewer.interviewer_group?._id === interviewerId,
			)?.interviewer_group || this.adminsList.docs?.find(interviewer => interviewer._id === interviewerId)
		);
	}

	saveSelectedInterviewersDataOnCahnge(): void {
		this.talentAcquisitionService
			.saveSelectedInterviewersDataOnCahnge({
				interviewers: this.generateInterviewers(),
				applicationId: this.applicationId,
			})
			.subscribe(data => {
				this.interviewersSuggestedDatesList = data;
			});
	}

	interviewListenerChanged($event: any, index: number): void {
		const evaluationFormControl = this.evaluationFormsFormGroup.get(this.evaluationFormInputs[index].key);
		$event.event?.control?.value
			? (evaluationFormControl?.disable(), evaluationFormControl?.patchValue(undefined))
			: (evaluationFormControl?.enable(), evaluationFormControl?.reset());
		if (this.websiteSettings.enable_interviewer_suggested_dates) {
			this.saveSelectedInterviewersDataOnCahnge();
		}
	}

	loadLocations(name = ''): Observable<LocationList> {
		return this.locationsService.getLocationsList({ name });
	}

	locationsDropdownSearched(event: any): void {
		this.loadLocations(event.data.term).subscribe(data => {
			this.locationDropdown.options = populateDropDownItems(data.docs);
		});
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
		this.canShowGeneratedHint();
		this.canShowMeetingLinkSourceType();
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

	openReasonModal(reason?: string): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant('talent_acquisition.reason_v2');
		modalReference.componentInstance.isSubmitButtonShown = false;
		modalReference.componentInstance.body = reason;
	}

	openSuggestedDatesModal({ index }: { index: number }): void {
		const modal = this.modalService.open(InterviewerSuggestedDatesModalComponent, {
			centered: true,
		});
		modal.componentInstance.suggestedDates = this.interviewersSuggestedDatesList?.[index]?.suggested_dates;
	}

	requestSuggestedDates({ index }: { index: number }): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.componentInstance.header = this.translateService.instant(
			'talent_acquisition.request_suggested_dates',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'talent_acquisition.request_suggested_dates_message',
		);
		modalReference.result.then(data => {
			if (data) {
				this.talentAcquisitionService
					.requestSuggestedDate({
						suggestedDatesItem: this.interviewersSuggestedDatesList?.[index],
						applicationId: this.applicationId,
					})
					.subscribe(() => {
						this.interviewersSuggestedDatesList[index].status = 2;
						this.toastService.show(
							this.translateService.instant('talent_acquisition.suggested_dates_submitted_successfully'),
							{
								classname: 'bg-success text-light',
							},
						);
					});
			}
		});
	}

	openExtraFieldValuesModal(): void {
		this.extraFieldsService.openExtraFieldValuesModal(
			this.extraFieldValues,
			`settings.extra_fields.interview_details`,
		);
	}
}
