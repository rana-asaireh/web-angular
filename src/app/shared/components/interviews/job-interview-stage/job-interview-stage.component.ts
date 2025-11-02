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
import { Applicant, JobSeeker } from '@shared/models/applicant';
import { JobsService } from 'src/app/modules/job-seeker/jobs/services/jobs.service';
import {
	InterviewGETModel,
	Slot,
	RescheduleInterviewBody,
	SuggestedDate,
	SuggestedDateWithExtraField,
} from '@shared/models/interview.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { FormGroup } from '@angular/forms';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbActiveModal, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { DatePipe } from '@angular/common';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ReasonForRejectionComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/reason-for-rejection/reason-for-rejection.component';
import { UTCToTimezone } from '@shared/utilities/dates';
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
import { Observable, finalize, map } from 'rxjs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ActivatedRoute } from '@angular/router';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { INTERVIEWS_ACTION } from '@shared/constants/jobs';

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
	@Input() interviewSlot!: InterviewGETModel;
	@Input() interview!: InterviewGETModel;
	@Input() easyApproval = false;
	@Input() canRescheduleInterview = false;
	@Input() canCandidateSuggestInterviewDateOnReject = false;
	@Input() rejectedInterview = false;
	@Input() acceptedInterview = false;
	@ContentChild('rejectAcceptInterviewButton') rejectAcceptInterviewButtonRef!: TemplateRef<any>;
	@Output() rejectAcceptInterviewDefault: EventEmitter<any> = new EventEmitter();
	@Output() interviewModalClosed: EventEmitter<void> = new EventEmitter();
	@Output() disabledEmit: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() suggestDatesSubmitted: EventEmitter<void> = new EventEmitter();
	@ViewChild('interviewDateTimePopup') interviewDateTimePopup: any;
	selectedInterview: InterviewGETModel | null = null;
	interviewActionModal!: NgbModalRef;
	dateTimeDetailsForInterviewModalReference: any;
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
	isCandidateSuggestedInterviewDatesEnabled = false;
	enableCandidateSuggestedInterviewDates = false;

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
		private getFieldTranslation: getFieldTranslationPipe,
		private websiteSettingsService: WebsiteSettingsService,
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
		this.loadWebsiteSettings();
	}

	get canShowRescheduleButton(): boolean {
		const interview = this.interview;
		const isAccepted = interview.details?.response?.accepted ?? false;
		if (!interview || !isAccepted || interview.status === RESCHEDULE_INTERVIEW_STATUS.CANCELLED) {
			return false;
		}

		const canRescheduleInterview = this.canRescheduleInterview && isAccepted;
		const canSuggestInterviewDate =
			this.canCandidateSuggestInterviewDateOnReject && !!this.interview.details?.response && !isAccepted;
		const hasNoPendingInterviewSuggestionReschedule =
			!this.interview?.reschedule_suggestions ||
			this.interview?.reschedule_suggestions?.status !== RESCHEDULE_INTERVIEW_STATUS.PENDING;
		const hasInterviewEvaluation = this.interview?.evaluation?.length;

		return (
			(canRescheduleInterview || canSuggestInterviewDate) &&
			hasNoPendingInterviewSuggestionReschedule &&
			!hasInterviewEvaluation
		);
	}

	loadWebsiteSettings(): void {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.enableCandidateSuggestedInterviewDates = websiteSettings?.enable_candidate_suggested_interview_dates;
		this.isCandidateSuggestedInterviewDatesEnabled = !!websiteSettings.enable_candidate_suggested_interview_dates;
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
					this.interviewSlot = data.docs[0];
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
			.subscribe({
				next: data => {
					const responseData = this.processFilterService.parseResponse({ data, page: 1 }).responseData;
					this.interview = responseData.docs[0];
					if (this.interview) {
						this.fillInterviewData();
					}
					this.disabledEmit.emit(false);
					this.isLoading = false;
				},
				error: () => {
					this.disabledEmit.emit(false);
				},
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

		if (this.slots.length === 1) {
			this.slotForm.patchValue({
				slotsRadio: this.slots[0]._id,
			});
		}

		if (this.interview.additional_information) {
			this.extraFieldsService.parseValues(this.interview.additional_information);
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

	closeModal(): void {
		this.interviewActionModal.close();
	}

	setInterviewActionModalLoading(isLoading: boolean) {
		this.interviewActionModal.componentInstance.isLoading = isLoading;
	}

	rescheduleInterview(): void {
		this.interviewActionModal = this.modalService.open(AcceptProfileModalComponent);
		const { componentInstance } = this.interviewActionModal;
		componentInstance.fromCandidateSite = true;
		componentInstance.isApproveReasonRequired = true;
		componentInstance.enableCandidateSuggestedInterviewDates = this.enableCandidateSuggestedInterviewDates;
		componentInstance.shouldShowDeleteForSuggestedDate = true;
		componentInstance.onAcceptReject = (data: RescheduleInterviewBody) => {
			this.setInterviewActionModalLoading(true);
			this.interviewService
				.rescheduleInterview(this.interview._id, data)
				.subscribe(() => {
					this.toastService.show(this.translate.instant('job_seeker.reschedule_interview_successfully'), {
						classname: 'bg-success text-light',
					});
					this.loadInterview(this.jobItem._id);
					this.closeModal();
				})
				.add(() => {
					this.setInterviewActionModalLoading(false);
				});
		};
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

	acceptInterview(): void {
		this.slotForm.markAllAsTouched();
		if (!this.slotForm.valid) {
			this.interviewModalClosed.emit();
			return;
		}

		this.getExtraFields(this.interview._id).subscribe((fields: DynamicInput[]) => {
			const modalReference = this.modalService.open(ModalComponent);
			this.interviewActionModal = modalReference;

			modalReference.componentInstance.type = MODAL_TYPES.FORM;
			modalReference.componentInstance.inputs = fields;
			modalReference.componentInstance.submitLabel = 'others.accept';
			modalReference.componentInstance.confirmationType = 'submit';
			modalReference.componentInstance.closeModalOnSubmit = false;
			modalReference.componentInstance.header = this.translate.instant(
				'job_seeker.' + (fields?.length ? 'fill_and_' : '') + 'accept_interview_confirmation_title',
			);
			modalReference.componentInstance.body = this.translate.instant(
				'job_seeker.' + (fields?.length ? 'fill_and_' : '') + 'accept_interview_confirmation_body',
			);

			modalReference.componentInstance.formSubmitted.subscribe((formValue: any) => {
				modalReference.componentInstance.isLoading = true;
				formValue = this.extraFieldsService.formatPayloadToApi(formValue, fields);
				// Accept interview
				this.acceptOrRejectInterview({
					action: 'accept',
					selectedSlot:
						this.interview.type === INTERVIEW_TIME_TYPE.FIXED
							? this.interview.slots[0]._id
							: this.slotForm.value.slotsRadio,
					reason: '',
					extraFieldValues: formValue,
					modalRef: modalReference,
				});
			});

			modalReference.result.finally(() => {
				this.resetAndCloseInterviewLoading();
			});
		});
	}

	rejectInterview(): void {
		const title = 'job_seeker.reject_interview';
		const submitLabel = 'others.reject';
		this.interviewActionModal = this.openInterviewModal({
			action: INTERVIEWS_ACTION.REJECT,
			title,
			submitLabel,
		});
		this.interviewActionModal.componentInstance.onAcceptReject = (
			rescheduleInterviewData: SuggestedDateWithExtraField,
		): void => {
			const { reason, extra_fields, dates, timezone } = rescheduleInterviewData ?? {};
			const interviewRejectReason = reason ?? this.reasonForm.value.reason;
			this.setInterviewActionModalLoading(true);
			this.handleInterviewAction({
				action: 'reject',
				selectedSlot: null,
				reason: interviewRejectReason,
				extraFieldValues: extra_fields,
				...(dates &&
					timezone && {
						rescheduleData: {
							dates,
							timezone,
						},
					}),
			});
		};
		this.interviewActionModal.result.finally(() => {
			this.resetAndCloseInterviewLoading();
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
					formValue = this.extraFieldsService.formatPayloadToApi(formValue, fields);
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
		this.interviewActionModal = this.isCandidateSuggestedInterviewDatesEnabled
			? this.interviewService.openAcceptProfileModal()
			: this.interviewService.openRejectionModal({ reasonForm: this.reasonForm });
		this.interviewActionModal.componentInstance.onAcceptReject = (rescheduleInterviewData: SuggestedDate): void => {
			this.setInterviewActionModalLoading(true);
			this.interviewService.rejectInterview({
				easyApproval: this.easyApproval,
				interviewSlot: this.interviewSlot,
				jobItem: this.jobItem,
				reason: this.reasonForm.value.reason,
				...(this.isCandidateSuggestedInterviewDatesEnabled && { rescheduleInterviewData }),
				onFailure: () => {
					this.setInterviewActionModalLoading(false);
				},
			});
		};
	}

	translateTimeZone(timeZone: string): string {
		return this.timeZoneService.translateTimeZone(timeZone);
	}

	getExtraFields(interviewId: string): Observable<DynamicInput[]> {
		return this.extraFieldsService
			.getValues(
				interviewId,
				EXTRA_FIELD_GROUP.FACE_TO_FACE_INTERVIEW,
				this.easyApproval ? { action: this.activatedRoute.snapshot.queryParams.action } : {},
			)
			.pipe(
				map(fields => {
					return fields.map(field => {
						return {
							...field.input,
							key: field.input._id || '',
							label: this.getFieldTranslation.transform(field.input, 'label'),
						};
					});
				}),
			);
	}

	viewAdditionalInformation(): void {
		if (this.interview.additional_information) {
			this.extraFieldsService.openExtraFieldValuesModal(
				this.interview.additional_information,
				'talent_acquisition.additional_information',
			);
		}
	}

	openInterviewModal({
		action,
		title,
		submitLabel,
	}: {
		action: string;
		title: string;
		submitLabel: string;
	}): NgbModalRef {
		const modal =
			this.isCandidateSuggestedInterviewDatesEnabled || action === INTERVIEWS_ACTION.ACCEPT
				? this.interviewService.openAcceptProfileModal({ submitLabel, title })
				: this.modalService.open(ReasonForRejectionComponent, {
						ariaLabelledBy: 'modal-basic-title',
						centered: true,
				  });

		if (!this.isCandidateSuggestedInterviewDatesEnabled && action === INTERVIEWS_ACTION.REJECT) {
			modal.componentInstance.form = this.reasonForm;
			modal.componentInstance.title = title;
			modal.componentInstance.submitLabel = submitLabel;
		}

		return modal;
	}

	acceptOrRejectInterview({
		action,
		selectedSlot,
		reason,
		extraFieldValues,
		modalRef,
	}: {
		action: 'accept' | 'reject';
		selectedSlot?: string;
		reason: string;
		extraFieldValues?: { [key: string]: string | number };
		modalRef?: NgbModalRef;
	}): void {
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

		this.jobsService
			.acceptOrRejectInterview(this.interview._id, body)
			.pipe(
				finalize(() => {
					// Always runs on complete or error
					modalRef?.componentInstance && (modalRef.componentInstance.isLoading = false);
				}),
			)
			.subscribe({
				next: data => {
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
					modalRef?.close();
				},
				error: () => {
					this.interviewModalClosed.emit();
				},
			});
	}

	handleInterviewAction({
		action,
		selectedSlot,
		reason,
		extraFieldValues,
		rescheduleData,
	}: {
		action: 'accept' | 'reject';
		selectedSlot: string | null;
		reason: string;
		extraFieldValues?: { [key: string]: string | number };
		rescheduleData?: { dates?: Date[]; timezone?: string };
	}): void {
		const commonPayload = {
			action,
			reason,
			selected_slot: selectedSlot ?? undefined,
			jobseeker: this.easyApproval ? this.approver?._id : undefined,
			extra_fields: extraFieldValues,
		};
		const { dates, timezone } = rescheduleData || {};
		const isRescheduling = !!dates?.length && !!timezone;

		const payload = isRescheduling ? { ...commonPayload, dates, timezone } : commonPayload;

		this.isLoading = true;

		const rescheduleInterviewApiCall = isRescheduling
			? this.interviewService.rescheduleInterview(this.interview?._id, {
					...payload,
					dates: dates ?? [],
					timezone: timezone ?? '',
			  })
			: this.jobsService.acceptOrRejectInterview(this.interview?._id, payload);

		rescheduleInterviewApiCall.subscribe(
			() => {
				const successKey =
					action === INTERVIEWS_ACTION.ACCEPT
						? 'job_seeker.interview_accepted_successfully'
						: 'job_seeker.interview_rejected_successfully';
				this.toastService.showToastMessage({
					message: this.translate.instant(successKey),
				});
				this.closeModal();
				this.actionClicked.emit();
				this.loadInterview(this.jobItem._id);
			},
			() => {
				this.resetAndCloseInterviewLoading();
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	resetAndCloseInterviewLoading(): void {
		this.setInterviewActionModalLoading(false);
		this.isLoading = false;
		this.interviewModalClosed.emit();
	}
}
