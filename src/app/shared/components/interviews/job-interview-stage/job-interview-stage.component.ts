import {
	Component,
	ContentChild,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	TemplateRef,
	ViewChild,
} from '@angular/core';
import { Applicant, InterviewSlotGET, JobSeeker } from '@shared/models/applicant';
import { JobsService } from 'src/app/modules/job-seeker/jobs/services/jobs.service';
import { InterviewGETModel, Slot, RescheduleInterviewBody } from '@shared/models/interview.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { FormGroup } from '@angular/forms';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbActiveModal, NgbModal, NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { DatePipe } from '@angular/common';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ReasonForRejectionComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/reason-for-rejection/reason-for-rejection.component';
import { UTCToTimezone, hoursMinutesSeconds, yearMonthDay } from '@shared/utilities/dates';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { DAYS_OF_WEEK } from '@shared/constants/general';
import { INTERVIEW_CHANNEL, INTERVIEW_TIME_TYPE, RESCHEDULE_INTERVIEW_STATUS } from '@shared/constants/stages';
import spacetime from 'spacetime';
import { Admin } from '@shared/models/job-post.model';
import { getClickableLink } from '@shared/utilities/url';

import { AcceptProfileModalComponent } from '@shared/components/accept-profile-modal/accept-profile-modal.component';
import { InterviewService } from 'src/app/modules/admin/talent-acquisition/services/interview.service';
import { TimezonesService } from '@shared/services/timezones/timezones.service';
import { InterviewDateTimePopUpComponent } from '../interview-slot-details/interview-date-time-pop-up/interview-date-time-pop-up.component';
import { LocationsService } from 'src/app/modules/admin/dropdown-values/locations/locations.service';
import { ExtraFieldsService } from '@v2/extra-fields-v2/services/extra-fields.service';
import { EXTRA_FIELD_GROUP } from '@shared/constants/extra-fields';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { Observable, map } from 'rxjs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ActivatedRoute } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-job-interview-stage',
	templateUrl: './job-interview-stage.component.html',
	styleUrls: ['./job-interview-stage.component.scss'],
	providers: [DatePipe],
})
export class JobInterviewStageComponent implements OnInit, OnChanges {
	@Input() jobItem!: Applicant;
	@Output() actionClicked: EventEmitter<any> = new EventEmitter();
	@Input() approver!: Admin | JobSeeker;
	@Input() interviewSlot!: InterviewSlotGET;
	@Input() interview!: InterviewGETModel;
	@Input() easyApproval = false;
	@Input() canRescheduleInterview = false;
	@Input() rejectedInterview = false;
	@Input() acceptedInterview = false;
	@ContentChild('rejectAcceptInterviewButton') rejectAcceptInterviewButtonRef!: TemplateRef<any>;
	@Output() rejectAcceptInterviewDefault: EventEmitter<any> = new EventEmitter();
	@Output() interviewModalClosed: EventEmitter<void> = new EventEmitter();
	@ViewChild('interviewDateTimePopup') interviewDateTimePopup: any;
	selectedInterview: InterviewGETModel | null = null;
	dateTimeDetailsForInterviewModalReference: any;
	LANGUAGE = LANGUAGE;

	RESCHEDULE_INTERVIEW_STATUS = RESCHEDULE_INTERVIEW_STATUS;
	isLoading = false;
	interviewEndTime!: Date;
	reasonForm: FormGroup = new FormGroup({});
	slotForm: FormGroup = new FormGroup({});
	reason = new TextArea({
		key: 'reason',
		label: 'job_seeker.reason_for_rejection_title',
		validation: { required: true },
		config: {
			rows: 5,
		},
	});
	slots: Slot[] = [];
	slotsRadio!: Radio;
	selectedSlot = '';
	currentLanguage = '';
	interviewTimeType = INTERVIEW_TIME_TYPE;
	interviewChannel = INTERVIEW_CHANNEL;
	interviewAvailableTime: InputBase<any> = new Dropdown({
		key: 'interviewAvailableTime',
		value: '',
		label: 'talent_acquisition.select_interview_time',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
	});
	localizedDatePipe: LocalizedDatePipe;
	timeZoneOffset?: string;
	getClickableLink = getClickableLink;

	constructor(
		private jobsService: JobsService,
		public translate: TranslateService,
		private toastService: ToastService,
		private inputsGeneratorService: InputsGeneratorService,
		private modalService: NgbModal,
		private processFilterService: ProcessFiltersService,
		private talentAcquisitionService: TalentAcquisitionService,
		private interviewService: InterviewService,
		public locationsService: LocationsService,
		public timeZoneService: TimezonesService,
		private extraFieldsService: ExtraFieldsService,
		private activatedRoute: ActivatedRoute,
		private currentUserService: CurrentUserService,
	) {
		this.localizedDatePipe = new LocalizedDatePipe(translate);
	}
	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.acceptedInterview?.currentValue) {
			this.acceptInterview();
			this.rejectAcceptInterviewDefault.emit();
		}
		if (changes?.rejectedInterview?.currentValue) {
			this.rejectInterview();
			this.rejectAcceptInterviewDefault.emit();
		}
	}

	ngOnInit(): void {
		this.fillData();
		this.getCurrentLanguage();
	}

	getCurrentLanguage(): void {
		this.currentLanguage = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
	}

	fillData(): void {
		if (!this.easyApproval) {
			this.loadInterview(this.jobItem._id);
			if (this.jobItem?.interview_slot) {
				const interviewSlotId: string = (this.jobItem.interview_slot as Slot)?._id
					? (this.jobItem.interview_slot as Slot)?._id
					: (this.jobItem.interview_slot as string);
				this.talentAcquisitionService.findInterviewSlotsDetails(interviewSlotId, {}).subscribe(data => {
					if (!data.docs?.length) {
						return;
					}
					this.interviewSlot = data.docs[0] as InterviewSlotGET;
					this.fillInterviewDetails();
				});
			}
		} else {
			if (this.interview) {
				this.fillInterviewData();
			}
			if (this.interviewSlot) {
				this.fillInterviewDetails();
			}
		}
	}

	fillInterviewDetails(): void {
		this.interviewAvailableTime.options = this.interviewSlot.time_slots?.map((time, index) => {
			return {
				id: index,
				key: time.toString(),
				value: UTCToTimezone(
					time.toString(),
					this.interviewSlot.timezone
						? this.translate.instant(`interview.timezone.${this.interviewSlot.timezone}`)
						: '',
					this.localizedDatePipe,
					true,
				) as string,
			};
		});
		this.slotForm.addControl(
			'interviewAvailableTime',
			this.inputsGeneratorService.generateFormControl(this.interviewAvailableTime),
		);
	}

	loadInterview(jobApplicationId: string): void {
		this.jobsService
			.getActiveInterview(jobApplicationId, {
				active_interview: 'active',
				stage: this.jobItem.current_stage.stage._id,
			})
			.subscribe(data => {
				const responseData = this.processFilterService.parseResponse({ data, page: 1 }).responseData;
				this.interview = responseData.docs[0];
				if (this.interview) {
					this.fillInterviewData();
				}
				this.isLoading = false;
			});
	}

	fillInterviewData(): void {
		const interviewTimeZoneOffset = spacetime.now(this.interview.details.timezone).offset() / 60;
		this.timeZoneOffset =
			interviewTimeZoneOffset >= 0 ? `+${interviewTimeZoneOffset}` : `${interviewTimeZoneOffset}`;
		this.interviewEndTime = new Date(this.interview.details.time);
		this.interviewEndTime.setMinutes(this.interviewEndTime.getMinutes() + this.interview.details.duration);
		this.slots = this.interview.slots.sort(
			(slot1, slot2) => new Date(slot1.time).getTime() - new Date(slot2.time).getTime(),
		);
		if (this.interview.type === INTERVIEW_TIME_TYPE.CALENDER) {
			this.slotsRadio = new Radio({
				key: 'slotsRadio',
				value: false,
				label: '',
				config: {
					vertical: true,
					values: this.slots.map((slot: Slot) => {
						return {
							value: slot._id,
							label: this.formatSlotTime(slot.time, slot.duration, this.translateTimeZone(slot.timezone)),
						};
					}),
				},
				validation: { required: true },
			});
			this.slotForm.addControl('slotsRadio', this.inputsGeneratorService.generateFormControl(this.slotsRadio));
			this.selectedSlot = this.formatSlotTime(
				this.interview.details.time,
				this.interview.details.duration,
				this.interview.details.timezone,
			);
		}
	}
	openTimeDetailsForInterview(interview: InterviewGETModel): void {
		const interviewDateTimePopUp = this.modalService.open(InterviewDateTimePopUpComponent);
		interviewDateTimePopUp.componentInstance.timeSlots = interview.slots;
		interviewDateTimePopUp.result.then(
			() => {},
			() => {},
		);
	}

	rescheduleInterview(): void {
		const modalReference = this.modalService.open(AcceptProfileModalComponent);
		modalReference.componentInstance.fromCandidateSite = true;
		modalReference.componentInstance.isApproveReasonRequired = true;
		modalReference.result.then((data: RescheduleInterviewBody) => {
			this.isLoading = true;
			this.interviewService.rescheduleInterview(this.interview._id, data).subscribe(
				() => {
					this.toastService.show(this.translate.instant('job_seeker.reschedule_interview_successfully'), {
						classname: 'bg-success text-light',
					});
					this.loadInterview(this.jobItem._id);
				},
				() => {
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
		});
	}

	formatSlotTime(time: Date, duration: number, timezone: string): string {
		const startTime = this.localizedDatePipe.transform(time, 'h:mm a');
		const endTimeDateObj = new Date(time);
		endTimeDateObj.setMinutes(endTimeDateObj.getMinutes() + duration);
		const endTime = this.localizedDatePipe.transform(endTimeDateObj, 'h:mm a');
		const date = this.localizedDatePipe.transform(endTimeDateObj, 'd MMM, y');
		const dayOfWeek = this.translate.instant(DAYS_OF_WEEK[endTimeDateObj.getDay()]);
		let str = '';
		if (startTime && endTime && date) {
			str = `${dayOfWeek} ${startTime} - ${endTime} (${timezone}) ${date}`;
		}

		return str;
	}

	acceptOrRejectInterview(
		action: string,
		selectedSlot: string,
		reason: string,
		extraFieldValues?: { [key: string]: string | number },
	): void {
		let body: any = {};
		if (!selectedSlot) {
			body = { action, reason };
		} else {
			body = { action, selected_slot: selectedSlot, reason };
		}
		if (this.easyApproval) {
			body.jobseeker = this.approver?._id;
		}
		if (extraFieldValues) {
			body.extra_fields = extraFieldValues;
		}

		this.jobsService.acceptOrRejectInterview(this.interview._id, body).subscribe(
			data => {
				if (data) {
					const msg =
						action === 'accept'
							? 'job_seeker.interview_accepted_successfully'
							: 'job_seeker.interview_rejected_successfully';
					this.toastService.show(this.translate.instant(msg), {
						classname: 'bg-success text-light',
					});
					if (!this.easyApproval) {
						this.loadInterview(this.jobItem._id);
					}
				}
				this.actionClicked.emit();
			},
			() => {
				this.interviewModalClosed.emit();
			},
		);
	}

	acceptInterview(): void {
		this.slotForm.markAllAsTouched();
		if (this.slotForm.valid) {
			this.getExtraFields(this.interview._id).subscribe((fields: DynamicInput[]) => {
				const modalReference = this.modalService.open(ModalComponent);
				modalReference.componentInstance.type = MODAL_TYPES.FORM;
				modalReference.componentInstance.inputs = fields;
				modalReference.componentInstance.submitLabel = 'others.accept';
				modalReference.componentInstance.confirmationType = 'submit';
				modalReference.componentInstance.header = this.translate.instant(
					'job_seeker.' + (fields?.length ? 'fill_and_' : '') + 'accept_interview_confirmation_title',
				);
				modalReference.componentInstance.body = this.translate.instant(
					'job_seeker.' + (fields?.length ? 'fill_and_' : '') + 'accept_interview_confirmation_body',
				);
				modalReference.result
					.then(formValue => {
						formValue = this.parseValue(formValue, fields);
						// accept interview
						this.acceptOrRejectInterview(
							'accept',
							this.interview.type === INTERVIEW_TIME_TYPE.FIXED
								? this.interview.slots[0]._id
								: this.slotForm.value.slotsRadio,
							'',
							formValue,
						);
					})
					.catch(() => {
						this.interviewModalClosed.emit();
					});
			});
		}
	}

	rejectInterview(): void {
		const modal = this.modalService.open(ReasonForRejectionComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modal.componentInstance.form = this.reasonForm;
		modal.result
			.then(() => {
				this.acceptOrRejectInterview('reject', '', this.reasonForm.value.reason);
			})
			.catch(() => {
				this.interviewModalClosed.emit();
			});
	}

	reasonFormSubmitted(modal: NgbActiveModal): void {
		this.reasonForm.markAllAsTouched();
		if (this.reasonForm.valid) {
			modal.close();
		}
	}

	selectInterviewTime(): void {
		this.getExtraFields(
			this.easyApproval
				? this.interviewSlot._id
				: (this.jobItem.interview_slot as Slot)?._id
				? (this.jobItem.interview_slot as Slot)?._id
				: (this.jobItem.interview_slot as string),
		).subscribe((fields: DynamicInput[]) => {
			const modalReference = this.modalService.open(ModalComponent, {
				ariaLabelledBy: 'modal-basic-title',
				centered: true,
			});
			modalReference.componentInstance.body = this.translate.instant(
				'talent_acquisition.interview_selection_confirmation',
			);
			modalReference.componentInstance.header = this.translate.instant(
				'talent_acquisition.interview_time_confirmation',
			);
			modalReference.componentInstance.confirmationType = 'submit';
			modalReference.componentInstance.type = MODAL_TYPES.FORM;
			modalReference.componentInstance.inputs = fields;
			modalReference.result
				.then(formValue => {
					formValue = this.parseValue(formValue, fields);
					const body = {
						interview_slot: this.easyApproval
							? this.interviewSlot._id
							: (this.jobItem.interview_slot as Slot)?._id
							? (this.jobItem.interview_slot as Slot)?._id
							: (this.jobItem.interview_slot as string),
						interview_time: this.slotForm.controls.interviewAvailableTime.value,
						job_application: this.jobItem._id,
						jobseeker: this.jobItem.jobseeker,
						extra_fields: formValue,
					};
					this.talentAcquisitionService.bookAnInterview(body, {}).subscribe(_ => {
						this.toastService.show(this.translate.instant('job_seeker.interview_accepted_successfully'), {
							classname: 'bg-success text-light',
						});
						window.location.reload();
					});
				})
				.catch(() => {});
		});
	}

	rejectBulkInterview(): void {
		const modal = this.modalService.open(ReasonForRejectionComponent, { centered: true });
		modal.componentInstance.form = this.reasonForm;
		modal.result
			.then(() => {
				const body = {
					interview_slot: this.easyApproval
						? this.interviewSlot._id
						: (this.jobItem.interview_slot as Slot)?._id
						? (this.jobItem.interview_slot as Slot)?._id
						: (this.jobItem.interview_slot as string),
					job_application: this.jobItem._id,
					jobseeker: this.jobItem.jobseeker,
					reason: this.reasonForm.value.reason,
				};
				this.talentAcquisitionService.rejectBulkInterview(body, {}).subscribe(_ => {
					this.toastService.show(this.translate.instant('job_seeker.interview_rejected_successfully'), {
						classname: 'bg-success text-light',
					});
					window.location.reload();
				});
			})
			.catch(() => {});
	}

	translateTimeZone(timeZone: string): string {
		return this.timeZoneService.translateTimeZone(timeZone);
	}

	getExtraFields(interviewId: string): Observable<DynamicInput[]> {
		return this.extraFieldsService
			.getValues(
				interviewId,
				EXTRA_FIELD_GROUP.INTERVIEW,
				this.easyApproval ? { action: this.activatedRoute.snapshot.queryParams.action } : {},
			)
			.pipe(
				map(fields => {
					return fields.map(field => {
						const labelAR = field.input.translations?.AR?.name || field.input?.label || '';
						const labelEN = field.input.translations?.EN?.name || field.input?.label || '';
						const selectedLabel = this.currentLanguage === LANGUAGE.AR ? labelAR : labelEN;
						return {
							...field.input,
							key: field.input._id || '',
							label: selectedLabel,
						};
					});
				}),
			);
	}

	parseValue(
		formValue: { [key: string]: string | undefined | NgbTimeStruct },
		fields: DynamicInput[],
	): { [key: string]: string | undefined | NgbTimeStruct } {
		fields
			.filter(
				field => [INPUT_BUILDER_TYPES.DATE, INPUT_BUILDER_TYPES.TIME_PICKER].includes(field.type) && field._id,
			)
			.forEach(field => {
				const fieldId = field._id || '';
				if (field.type === INPUT_BUILDER_TYPES.DATE) {
					formValue[fieldId] = formValue[fieldId] ? yearMonthDay(formValue[fieldId]) : undefined;
				} else if (field.type === INPUT_BUILDER_TYPES.TIME_PICKER) {
					formValue[fieldId] = formValue[fieldId]
						? hoursMinutesSeconds(formValue[fieldId] as NgbTimeStruct)
						: undefined;
				}
			});
		return formValue;
	}
}
