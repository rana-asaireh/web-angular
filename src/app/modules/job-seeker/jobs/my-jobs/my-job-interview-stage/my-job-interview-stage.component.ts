import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { JobsService } from '../../services/jobs.service';
import { InterviewGETModel, Slot } from '@shared/models/interview.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import {
	TOAST_DEFAULT_DELAY,
	INTERVIEW_TIME_TYPE,
	INTERVIEW_CHANNEL,
	DAYS_OF_WEEK,
	TIME_ZONES,
} from '@shared/constants';
import { FormGroup } from '@angular/forms';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { DatePipe } from '@angular/common';
import { LocationGetModel } from '@shared/models/locations.model';
import { LocationsService } from 'src/app/modules/admin/dropdown-values/locations/locations.service';
import { MapComponent } from '@shared/components/map/map.component';
import { isObjectId } from '@shared/utilities/object';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';

@Component({
	selector: 'hyr-my-job-interview-stage',
	templateUrl: './my-job-interview-stage.component.html',
	styleUrls: ['./my-job-interview-stage.component.scss'],
	providers: [DatePipe],
})
export class MyJobInterviewStageComponent implements OnInit {
	@Input() jobItem!: Applicant;
	interview!: InterviewGETModel;
	interviewEndTime!: Date;
	@ViewChild('reasonForRejection') reasonForRejection: any;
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
	interviewLocation: LocationGetModel | undefined;
	TIME_ZONES = TIME_ZONES;

	constructor(
		private jobsService: JobsService,
		public translate: TranslateService,
		private toastService: ToastService,
		private inputsGeneratorService: InputsGeneratorService,
		private modalService: NgbModal,
		private datePipe: DatePipe,
		private locationsService: LocationsService,
		private processFilterService: ProcessFiltersService,
	) {}

	ngOnInit(): void {
		this.reasonForm.addControl('reason', this.inputsGeneratorService.generateFormControl(this.reason));
		this.loadInterview(this.jobItem.job_post._id, this.jobItem._id);
	}

	loadInterview(jobPostId: string, jobApplicationId: string): void {
		this.jobsService
			.getActiveInterview({
				job_post: jobPostId,
				job_application: jobApplicationId,
				active_interview: 'active',
				stage: this.jobItem.current_stage.stage._id,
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
				this.loadInterview(this.jobItem.job_post._id, this.jobItem._id);
			}
		});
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
		this.reasonForm.reset();
		this.modalService
			.open(this.reasonForRejection, { ariaLabelledBy: 'modal-basic-title', centered: true })
			.result.then(
				() => {
					this.acceptOrRejectInterview('reject', '', this.reasonForm.value.reason);
				},
				() => {},
			);
	}

	reasonFormSubmitted(modal: NgbActiveModal): void {
		this.reasonForm.markAllAsTouched();
		if (this.reasonForm.valid) {
			modal.close();
		}
	}

	loadLocation(id: string): void {
		this.locationsService.getLocationById(id).subscribe(data => {
			this.interviewLocation = data;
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
}
