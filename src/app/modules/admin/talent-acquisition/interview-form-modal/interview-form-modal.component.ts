import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';
import { DynamicInput, SelectedDates } from '@shared/models/dynamic-input.model';
import { Interviewer, InterviewGETModel } from '@shared/models/interview.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { InterviewService } from '../services/interview.service';
import { FormGroup } from '@angular/forms';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { INTERVIEW_TIME_TYPE } from '@shared/constants/stages';
import { UserGroup } from '@shared/models/user.model';

@Component({
	selector: 'hyr-interview-form-modal',
	templateUrl: './interview-form-modal.component.html',
	styleUrls: ['./interview-form-modal.component.scss'],
})
export class InterviewFormModalComponent implements OnInit {
	@Input() application!: Applicant;
	@Input() activeInterview!: InterviewGETModel;
	@Input() interviewsHistory!: InterviewGETModel[];
	@Input() interviewAdditionalInputs!: DynamicInput[];
	@Output() viewInterviewersCalendarClicked = new EventEmitter();
	interviewForm = new FormGroup({});
	modalSchema!: ModalWrapper;
	interviewFormSubmitted = false;
	isSubmitButtonEnabled = true;
	selectedDates: SelectedDates = {};
	selectedInterviewersObject: (UserGroup | Interviewer)[] = [];

	constructor(
		public activeModal: NgbActiveModal,
		public interviewService: InterviewService,
		public talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.initializeModalSchema();
	}

	initializeModalSchema(): void {
		this.modalSchema = {
			title: 'talent_acquisition.schedule_interview',
			submitLabel: 'others.submit',
			closeLabel: 'others.cancel',
		};
	}

	acceptRejectRescheduleInterviewRequested(result: { accept: boolean; reason?: string }): void {
		this.interviewService.acceptRejectRescheduleInterview(this.activeInterview?._id as string, result).subscribe(
			() => {
				this.activeModal.close();
			},
			() => {},
		);
	}

	submit(): void {
		this.interviewForm.markAllAsTouched();
		this.interviewFormSubmitted = true;
		const formValue = this.interviewForm.value;
		scrollToFirstInvalidControl();
		if (
			this.interviewForm.valid &&
			(formValue?.interviewTimeType === INTERVIEW_TIME_TYPE.FIXED || Object.keys(this.selectedDates).length)
		) {
			this.inviteCandidate();
			this.activeModal.close();
		}
	}

	inviteCandidate(): void {
		const formValue = this.interviewForm.value;
		this.isSubmitButtonEnabled = false;
		this.interviewService
			.checkInterviewersAvailability({
				formValue,
				selectedDates: this.selectedDates,
			})
			.subscribe({
				next: () => {
					this.interviewService.getInterviewAccessTokenDependingOnMeetingType({ formValue }).subscribe({
						next: () => {
							this.submitInviteInterview({ formValue });
						},
						error: () => {
							this.isSubmitButtonEnabled = true;
						},
					});
				},
				error: () => {
					this.isSubmitButtonEnabled = true;
				},
			});
	}

	submitInviteInterview({ formValue }: { formValue: unknown }): void {
		this.talentAcquisitionService
			.inviteCandidate({
				job_application: this.application._id,
				interviewAdditionalInputs: this.interviewAdditionalInputs,
				selectedDates: this.selectedDates,
				formValue,
				selectedInterviewersObject: this.selectedInterviewersObject,
			})
			.subscribe({
				next: () => {
					this.toastService.showToastMessage({ message: 'talent_acquisition.invitation_to_interview_sent' });
				},
				error: () => (this.isSubmitButtonEnabled = true),
			});
	}
}
