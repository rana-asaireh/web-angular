import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { TimePicker } from '@shared/components/form-inputs/components/time-picker/time-picker';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { FIXED_ROLES, INTERVIEW_CHANNEL, INTERVIEW_TIME_TYPE, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { AdminsList } from '@shared/models/admin.model';
import { EvaluationForms } from '@shared/models/evaluation-forms.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { combineLatest, Observable } from 'rxjs';
import { EvaluationFormService } from 'src/app/modules/admin/evaluation-form/service/evaluation-form.service';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Applicant } from '@shared/models/applicant';
import { TimezonesService } from '@shared/services/timezones/timezones.service';
import { Timezone } from '@shared/models/timezones';
import { Interview, InterviewGETModel } from '@shared/models/interview.model';
import { User } from '@shared/models/user.model';
import { formatDate } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { TalentAcquisitionService } from '../../../../services/talent-acquisition.service';
import { fromNgbDateToDate, hoursMinutesSeconds, yearMonthDay } from '@shared/utilities/dates';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbDate, NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';

export interface SelectedDates {
	[key: string]: (NgbDate & { slots: FormArray }) | null;
}
export interface LastSelectedDate {
	date: NgbDate;
	slots: FormArray;
}
@Component({
	selector: 'hyr-interview-action-from',
	templateUrl: './interview-action-from.component.html',
	styleUrls: ['./interview-action-from.component.scss'],
})
export class InterviewActionComponent implements OnInit, OnChanges {
	@Input() application!: Applicant;
	@Input() interviewsList: InterviewGETModel[] = [];
	@Output() refreshApplicant: EventEmitter<any> = new EventEmitter();

	interviewForm: FormGroup = new FormGroup({});
	INTERVIEW_DURATIONS_CUSTOM = 'custom';
	interviewDurations: any = [15, 30, 45, 60, this.INTERVIEW_DURATIONS_CUSTOM];
	adminsList!: AdminsList;
	evaluationFormsList!: EvaluationForms;
	interviewersDropdown!: Dropdown;
	interviewChannel!: InputBase<string | boolean>;
	addressDetails!: InputBase<string>;
	evaluationFormsDropdown!: Dropdown<{}>;
	interviewId!: InputBase<string>;
	interviewPassCode!: InputBase<string>;
	interviewTimeType = Object.values(INTERVIEW_TIME_TYPE);

	INTERVIEW_TIME_TYPE = INTERVIEW_TIME_TYPE;
	date!: Datepicker;
	time!: TimePicker;
	timeZoneDropdown!: Dropdown<{}>;
	interviewTabInitialized = false;
	customDuration!: TextBox<string>;
	timezones: Timezone[] = [];
	INTERVIEW_CHANNEL = INTERVIEW_CHANNEL;
	editMode = false;
	fullNamePipe: FullNamePipe;
	selectedDates: SelectedDates = {};
	lastSelectedDate!: LastSelectedDate | null;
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
	interviewFormSubmitted = false;

	constructor(
		private usersService: UsersService,
		private evaluationFormsService: EvaluationFormService,
		private inputsGeneratorService: InputsGeneratorService,
		private timezonesService: TimezonesService,
		private translateService: TranslateService,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private fb: FormBuilder,
	) {
		this.fullNamePipe = new FullNamePipe();
	}

	ngOnInit(): void {
		if (!this.interviewsList.length) {
			// if we do not have any interview, then show setup interview form
			this.editMode = true;
			combineLatest([this.loadInterviewers(), this.loadEvaluationForms(), this.loadTimeZones()]).subscribe(
				([adminsList, evaluationFormsList, timezones]) => {
					this.adminsList = adminsList;
					this.evaluationFormsList = evaluationFormsList;
					this.timezones = timezones;
					this.prepareInterViewForm();
				},
			);
		}
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.interviewsList?.currentValue?.length) {
			this.editMode = false;
		}
	}

	prepareInterViewForm(): void {
		this.interviewTabInitialized = true;
		const fullNamePipe = new FullNamePipe();

		this.interviewersDropdown = new Dropdown({
			key: 'interviewers',
			label: 'talent_acquisition.interviewers',
			config: {
				multiple: true,
			},
			validation: {
				required: true,
			},
			options: this.adminsList.docs.map((admin, index) => {
				return {
					id: index,
					key: admin._id,
					value: fullNamePipe.transform(admin),
				};
			}),
		});
		this.interviewChannel = new Radio({
			key: 'interviewChannel',
			value: INTERVIEW_CHANNEL.ONLINE,
			label: 'talent_acquisition.interview_channel.',
			config: {
				hideTopLabel: true,
				values: [
					{ value: INTERVIEW_CHANNEL.ONLINE, label: 'online_interview' },
					{ value: INTERVIEW_CHANNEL.FACE_TO_FACE, label: 'face_to_face_interview' },
				],
			},
			validation: { required: true },
		});
		this.addressDetails = new TextArea({
			key: 'addressDetails',
			label: 'talent_acquisition.address_details',
			config: {
				rows: 2,
			},
			validation: { required: true },
		});
		this.interviewId = new TextBox({
			key: 'interviewId',
			label: 'talent_acquisition.interview_id',
			validation: { required: true },
		});
		this.interviewPassCode = new TextBox({
			key: 'interviewPassCode',
			label: 'talent_acquisition.interview_pass_code',
			validation: { required: true },
		});
		this.evaluationFormsDropdown = new Dropdown({
			key: 'evaluationForms',
			label: 'talent_acquisition.evaluation_form',
			config: {
				multiple: true,
			},
			validation: {
				required: true,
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
			label: 'talent_acquisition.date',
			placeholder: '',
			validation: { required: true },
		});
		this.time = new TimePicker({
			key: 'time',
			label: 'talent_acquisition.time',
			placeholder: '',
			validation: { required: true },
			config: {
				meridian: true,
				spinners: false,
			},
		});
		this.timeZoneDropdown = new Dropdown({
			key: 'timeZone',
			label: 'talent_acquisition.time_zone',
			validation: {
				required: true,
			},
			options: this.timezones.map((timezone, index) => {
				return {
					id: index,
					key: timezone.name,
					value: timezone.name,
				};
			}),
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
		this.interviewForm.addControl(
			this.evaluationFormsDropdown.key,
			this.inputsGeneratorService.generateFormControl(this.evaluationFormsDropdown),
		);
		this.interviewForm.addControl('interviewDuration', new FormControl(''));
		// simulate selecting fixed time interview
		this.interviewForm.addControl('interviewTimeType', new FormControl(INTERVIEW_TIME_TYPE.FIXED));
		this.interviewTimeTypeClicked({
			srcElement: {
				value: INTERVIEW_TIME_TYPE.FIXED,
			},
		});
	}

	loadInterviewers(): Observable<any> {
		return this.usersService.getAdminWithRole(FIXED_ROLES.interviewer.key);
	}

	getInterviewDescription(interview: Interview): string {
		return `<strong>${this.fullNamePipe.transform(interview.created_by as User)}</strong> setup a${
			interview.type === INTERVIEW_CHANNEL.FACE_TO_FACE
				? ' ' + INTERVIEW_CHANNEL.FACE_TO_FACE
				: 'n ' + INTERVIEW_CHANNEL.ONLINE
		} interview at: <br> ${this.getInterviewTimeString(interview)}`;
	}

	getInterviewTimeString(interview: Interview): string {
		return interview.slots
			.map(slot => {
				return formatDate(
					slot.time,
					'd MMM, y - h:m:sa',
					this.translateService.currentLang || this.translateService.langs[0],
				);
			})
			.join(', ');
	}

	loadEvaluationForms(): Observable<any> {
		return this.evaluationFormsService.getAll({});
	}

	loadTimeZones(): Observable<any> {
		return this.timezonesService.loadTimeZones();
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
		} else {
			this.interviewForm.removeControl(this.date.key);
			this.interviewForm.removeControl(this.time.key);
		}
	}

	interviewChannelUpdated($event: any): void {
		if ($event.value === INTERVIEW_CHANNEL.FACE_TO_FACE) {
			// here we need to addressDetails input
			this.interviewForm.removeControl(this.interviewId.key);
			this.interviewForm.removeControl(this.interviewPassCode.key);
			this.interviewForm.addControl(
				this.addressDetails.key,
				this.inputsGeneratorService.generateFormControl(this.addressDetails),
			);
		} else {
			// here we need to remove addressDetails input if it exist
			this.interviewForm.removeControl(this.addressDetails.key);
			this.interviewForm.addControl(
				this.interviewId.key,
				this.inputsGeneratorService.generateFormControl(this.interviewId),
			);
			this.interviewForm.addControl(
				this.interviewPassCode.key,
				this.inputsGeneratorService.generateFormControl(this.interviewPassCode),
			);
		}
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

	inviteToInterview(): void {
		this.interviewFormSubmitted = true;
		this.interviewForm.markAllAsTouched();
		if (
			this.interviewForm.valid &&
			(this.interviewForm.value.interviewTimeType === INTERVIEW_TIME_TYPE.FIXED ||
				Object.keys(this.selectedDates).length)
		) {
			const formValue = this.interviewForm.value;
			this.talentAcquisitionService
				.inviteCandidate({
					job_application: this.application._id,
					type: formValue.interviewTimeType,
					interviewers: formValue.interviewers,
					passCode: formValue.interviewPassCode,
					link: formValue.interviewIdk,
					slots: this.getPayloadSlots(formValue, this.selectedDates),
				})
				.subscribe(() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.invitation_to_interview_sent'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.refreshApplicant.emit();
					this.editMode = false;
				});
		}
	}

	getPayloadSlots(formValue: any, selectedDates: SelectedDates): any {
		if (formValue.interviewTimeType === INTERVIEW_TIME_TYPE.FIXED) {
			return [
				{
					type: formValue.interviewChannel,
					duration: formValue.interviewDuration,
					time: new Date(yearMonthDay(formValue.date) + ' ' + hoursMinutesSeconds(formValue.time)),
					timezone: formValue.timeZone,
					// TODO: change this to what backend built
					online_meetings: [{ link: formValue.interviewId }],
					evaluation_form: formValue.evaluationForms,
				},
			];
		} else {
			const slotsArray: any[] = [];
			Object.keys(selectedDates).forEach(selectedDateString => {
				if (selectedDates[selectedDateString]) {
					selectedDates[selectedDateString]?.slots.value.forEach((slotTime: { time: NgbTimeStruct }) => {
						slotsArray.push({
							type: formValue.interviewChannel,
							duration: formValue.interviewDuration,
							time: new Date(
								selectedDates[selectedDateString]?.year || 0,
								selectedDates[selectedDateString]?.month || 0,
								selectedDates[selectedDateString]?.day || 0,
								slotTime.time.hour,
								slotTime.time.minute,
								slotTime.time.second,
							),
							timezone: formValue.timeZone,
							// TODO: change this to what backend built
							online_meetings: [{ link: formValue.interviewId }],
							evaluation_form: formValue.evaluationForms,
						});
					});
				}
			});
			return slotsArray;
		}
	}

	enableInterviewEditMode(): void {
		this.editMode = true;
	}

	onDateSelection(date: NgbDate): void {
		// unselect if the current selected date get clicked on it
		if (
			this.selectedDates[this.getDateString(date)] &&
			this.lastSelectedDate &&
			this.getDateString(this.lastSelectedDate.date) === this.getDateString(date)
		) {
			this.lastSelectedDate = null;
			this.selectedDates[this.getDateString(date)] = null;
		} else if (this.selectedDates[this.getDateString(date)]) {
			this.lastSelectedDate = {
				date,
				slots: this.selectedDates[this.getDateString(date)]?.slots || new FormArray([]),
			};
		} else {
			this.selectedDates[this.getDateString(date)] = {
				...date,
				after: date.after,
				before: date.before,
				equals: date.equals,
				slots: this.fb.array([
					new FormGroup({
						time: this.inputsGeneratorService.generateFormControl(this.timeSlotSchema),
					}),
				]),
			};

			this.lastSelectedDate = {
				date,
				slots: this.selectedDates[this.getDateString(date)]?.slots || new FormArray([]),
			};
		}
	}

	isDaySelected(date: any): boolean {
		return !!this.selectedDates[`${date.day}-${date.month}-${date.year}`];
	}

	getDateString(date: NgbDate): string {
		return `${date.day}-${date.month}-${date.year}`;
	}

	getSelectedDateFormGroup(selectedDate: LastSelectedDate): FormArray {
		return selectedDate.slots.get('slots') as FormArray;
	}

	// just to skip type validation here
	getFromGroup(formGroup: any): FormGroup {
		return formGroup;
	}

	addTimeSlot(): void {
		this.lastSelectedDate?.slots.push(
			new FormGroup({
				time: this.inputsGeneratorService.generateFormControl(this.timeSlotSchema),
			}),
		);
	}

	removeTimeSlot(index: number): void {
		this.lastSelectedDate?.slots.removeAt(index);
	}

	get selectedDatesLength(): number {
		return Object.keys(this.selectedDates).length;
	}

	getInterviewersList(interview: Interview): string {
		return interview.interviewers.map(interviewer => this.fullNamePipe.transform(interviewer)).join(',');
	}
}
