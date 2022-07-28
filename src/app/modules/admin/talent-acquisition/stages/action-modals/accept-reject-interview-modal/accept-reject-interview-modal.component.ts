import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import {
	INTERVIEW_CHANNEL,
	INTERVIEW_TIME_TYPE,
	DAYS_OF_WEEK,
	TOAST_DEFAULT_DELAY,
	TIME_ZONES,
} from '@shared/constants';
import { Applicant, InterviewSlotGET, InterviewSlots } from '@shared/models/applicant';
import { InterviewGETModel, Slot } from '@shared/models/interview.model';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { JobsService } from 'src/app/modules/job-seeker/jobs/services/jobs.service';
import { isObjectId } from '@shared/utilities/object';
import { LocationsService } from 'src/app/modules/admin/dropdown-values/locations/locations.service';
import { TranslateService } from '@ngx-translate/core';
import { LocationGetModel } from '@shared/models/locations.model';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { UTCToTimezone } from '@shared/utilities/dates';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { ToastService } from '@shared/services/toast/toast.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ReasonForRejectionComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/reason-for-rejection/reason-for-rejection.component';
import { MapComponent } from '@shared/components/map/map.component';

@Component({
	selector: 'hyr-accept-reject-interview-modal',
	templateUrl: './accept-reject-interview-modal.component.html',
	styleUrls: ['./accept-reject-interview-modal.component.scss'],
	providers: [DatePipe],
})
export class AcceptRejectInterviewModalComponent implements OnInit {
	@Input() modalHeader = '';
	@Input() modalBody = '';
	@Input() jobApplication!: Applicant;
	interview!: InterviewGETModel;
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
	isLoading = false;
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
	interviewTimeType = INTERVIEW_TIME_TYPE;
	interviewChannel = INTERVIEW_CHANNEL;
	TIME_ZONES = TIME_ZONES;
	interviewLocation: LocationGetModel | undefined;
	interviewSlot!: InterviewSlotGET;
	localizedDatePipe: LocalizedDatePipe;

	constructor(
		public modal: NgbActiveModal,
		private jobsService: JobsService,
		private processFilterService: ProcessFiltersService,
		private datePipe: DatePipe,
		private inputsGeneratorService: InputsGeneratorService,
		private locationsService: LocationsService,
		public translate: TranslateService,
		private talentAcquisitionService: TalentAcquisitionService,
		private modalService: NgbModal,
		private toastService: ToastService,
	) {
		this.localizedDatePipe = new LocalizedDatePipe(this.translate);
	}

	ngOnInit(): void {
		this.loadInterview(this.jobApplication.job_post._id, this.jobApplication._id);
		if (this.jobApplication?.interview_slot) {
			const interviewSlotId: string = (this.jobApplication.interview_slot as Slot)?._id
				? (this.jobApplication.interview_slot as Slot)?._id
				: (this.jobApplication.interview_slot as string);
			this.talentAcquisitionService.findInterviewSlotsDetails(interviewSlotId, {}).subscribe(data => {
				if (!data.docs?.length) {
					return;
				}
				this.fillInterviewDetails(data);
			});
		}
	}

	fillInterviewDetails(data: InterviewSlots): void {
		this.interviewSlot = data.docs[0] as InterviewSlotGET;
		this.interviewAvailableTime.options = this.interviewSlot.time_slots?.map((time, index) => {
			return {
				id: index,
				key: time.toString(),
				value: UTCToTimezone(
					time.toString(),
					this.interviewSlot?.timezone || '',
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

	loadInterview(jobPostId: string, jobApplicationId: string): void {
		this.jobsService
			.getActiveInterview({
				job_post: jobPostId,
				job_application: jobApplicationId,
				active_interview: 'active',
				stage: this.jobApplication.current_stage.stage._id,
			})
			.subscribe(data => {
				const responseData = this.processFilterService.parseResponse({ data, page: 1 }).responseData;
				this.interview = responseData.docs[0];
				if (this.interview) {
					this.interviewEndTime = new Date(this.interview.details.time);
					this.interviewEndTime.setMinutes(
						this.interviewEndTime.getMinutes() + this.interview.details.duration,
					);
					this.slots = this.interview.slots.sort(
						(slot1, slot2) => new Date(slot1.time).getTime() - new Date(slot2.time).getTime(),
					);
					if (this.interview.type === INTERVIEW_TIME_TYPE.CALENDER) {
						this.slotsRadio = new Radio({
							key: 'slotsRadio',
							value: false,
							label: '',
							config: {
								classes: 'flex-column',
								values: this.slots.map((slot: Slot) => {
									return {
										value: slot._id,
										label: this.formatSlotTime(slot.time, slot.duration, slot.timezone),
									};
								}),
							},
							validation: { required: true },
						});
						this.slotForm.addControl(
							'slotsRadio',
							this.inputsGeneratorService.generateFormControl(this.slotsRadio),
						);
						this.selectedSlot = this.formatSlotTime(
							this.interview.details.time,
							this.interview.details.duration,
							this.interview.details.timezone,
						);
					}
					if (
						this.interview.details.type === INTERVIEW_CHANNEL.FACE_TO_FACE &&
						this.interview.details.address &&
						isObjectId(this.interview.details.address)
					) {
						// if this is an id, then load location else it's old data
						this.loadLocation(this.interview.details.address);
					}
				}
			});
	}

	loadLocation(id: string): void {
		this.locationsService.getLocationById(id).subscribe(data => {
			this.interviewLocation = data;
		});
	}

	formatSlotTime(time: Date, duration: number, timezone: string): string {
		const startTime = this.datePipe.transform(time, 'h:mm a');
		const endTimeDateObj = new Date(time);
		endTimeDateObj.setMinutes(endTimeDateObj.getMinutes() + duration);
		const endTime = this.datePipe.transform(endTimeDateObj, 'h:mm a');
		const date = this.datePipe.transform(endTimeDateObj, 'd MMM, y');
		const dayOfWeek = this.translate.instant(DAYS_OF_WEEK[endTimeDateObj.getDay()]);
		let str = '';
		if (startTime && endTime && date) {
			str = `${dayOfWeek} ${startTime} - ${endTime} (${timezone}) ${date}`;
		}

		return str;
	}

	acceptOrRejectInterview(action: string, selectedSlot: string, reason: string): void {
		let body = {};
		if (!selectedSlot) {
			body = { action, reason };
		} else {
			body = { action, selected_slot: selectedSlot, reason };
		}

		this.jobsService.acceptOrRejectInterview(this.interview._id, body).subscribe(data => {
			if (data) {
				const msg =
					action === 'accept'
						? 'job_seeker.interview_accepted_successfully'
						: 'job_seeker.interview_rejected_successfully';
				this.toastService.show(this.translate.instant(msg), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				this.loadInterview(this.jobApplication.job_post._id, this.jobApplication._id);
			}
		});
	}

	openLocationOnMap(location: LocationGetModel): void {
		const modalReference = this.modalService.open(MapComponent, { size: 'lg' });
		modalReference.componentInstance.placeToSearchFor = location.address;
		modalReference.componentInstance.width = '100%';
		modalReference.componentInstance.height = '500';
		modalReference.result.then(
			() => {},
			() => {},
		);
	}

	acceptInterview(): void {
		this.slotForm.markAllAsTouched();
		if (this.slotForm.valid) {
			const modalReference = this.modalService.open(ModalComponent, {
				ariaLabelledBy: 'modal-basic-title',
				centered: true,
			});
			modalReference.componentInstance.header = this.translate.instant(
				'job_seeker.accept_interview_confirmation_title',
			);
			modalReference.componentInstance.body = this.translate.instant(
				'job_seeker.accept_interview_confirmation_body',
			);
			modalReference.result
				.then(() => {
					// accept interview
					if (this.interview.type === 'fixed') {
						this.acceptOrRejectInterview('accept', this.interview.slots[0]._id, '');
					} else {
						this.acceptOrRejectInterview('accept', this.slotForm.value.slotsRadio, '');
					}
				})
				.catch(() => {});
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
			.catch(() => {});
	}
}
