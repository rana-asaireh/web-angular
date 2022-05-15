import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { JobPost } from '@shared/models/job-post-item.model';
import { Applicant } from '@shared/models/applicant';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { Stage } from '@shared/models/stages.model';
import { INPUT_BUILDER_TYPES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { EmailTemplatesService } from 'src/app/modules/admin/email-templates/service/email-templates.service';
import { EmailTemplate } from '@shared/models/templates';
@Component({
	selector: 'hyr-move-candidate-to-next-stage-modal',
	templateUrl: './move-candidate-to-next-stage-modal.component.html',
	styleUrls: ['./move-candidate-to-next-stage-modal.component.scss'],
})
export class MoveCandidateToNextStageModalComponent implements OnInit {
	modalHeader = '';
	modalBody = '';
	nextStage!: Stage;
	@Output() closeModal = new EventEmitter<any>();
	@Output() candidateMovedToNextStage = new EventEmitter<any>();
	@Input() jobDetails!: JobPost | JobPostGETModel;
	@Input() applicantData!: Applicant;
	isLoading = false;
	formGroup: FormGroup = new FormGroup({});
	emailTemplate: EmailTemplate = {
		_id: '',
		content: '',
		name: '',
		subject: '',
		email_variables: [],
		email_enabled: true,
	};

	notifyCandidate: DynamicInput = {
		key: 'notify_candidate',
		label: 'Notify Candidate',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,

		config: {
			hideTopLabel: true,
		},
	};

	constructor(
		private translateService: TranslateService,
		private toastService: ToastService,
		private talentAcquisitionService: TalentAcquisitionService,
		private modal: NgbActiveModal,
		private emailTemplatesService: EmailTemplatesService,
	) {}

	ngOnInit(): void {
		let cuurentStageIndex = -1;
		if (this.applicantData) {
			cuurentStageIndex = this.jobDetails.stages_clone.findIndex(
				stage => stage._id === this.applicantData.current_stage.stage._id,
			);
			this.nextStage = this.jobDetails.stages_clone[cuurentStageIndex + 1];
		}
		this.getModalData();
		this.getEmailTemplate();
	}

	getEmailTemplate(): void {
		this.emailTemplatesService.getItemByName(this.getStageName()).subscribe((data: EmailTemplate[]) => {
			this.emailTemplate = data[0];
		});
	}
	getStageName(): string {
		if (this.nextStage.actions && this.nextStage.actions.length !== 0) {
			switch (this.nextStage.actions[0].name) {
				case 'offer_cycle':
					return 'your job application has been moved to offer stage';
				case 'checklist_with_upload':
					return 'your job application has been moved to onboarding stage';
			}
		}
		switch (this.nextStage.order) {
			// Successful stage
			case 999:
				return 'your job application has been moved to successful stage';
			// UnSuccessful stage
			case 1000:
				return 'your job application has been moved to unsuccessful stage';
		}
		return '';
	}
	getModalData(): void {
		this.modalHeader = this.translateService.instant('talent_acquisition.move_to_stage_confirmation_popup_header', {
			next_stage: this.nextStage.name,
		});
		this.modalBody = this.translateService.instant('talent_acquisition.move_to_stage_confirmation_popup_body', {
			next_stage: this.nextStage.name,
		});
	}
	closeModalFunction(): void {
		this.closeModal.emit();
		this.modal.dismiss(false);
	}
	hideNotifyCandidate(): boolean {
		if (this.nextStage.actions && this.nextStage.actions.length !== 0) {
			if (this.nextStage.actions[0].name === 'Interview') {
				return false;
			}
			if (this.nextStage.name === 'Junk') {
				return false;
			}
		}
		return true;
	}

	onSubmit(): void {
		this.isLoading = true;
		this.talentAcquisitionService
			.moveToStage(this.applicantData._id, this.nextStage._id, !!this.formGroup.value.notify_candidate)
			.subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.candidate_moved_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.closeModal.emit();
					this.modal.close(true);
					this.candidateMovedToNextStage.emit();
				},
				() => {
					this.isLoading = false;
				},
			);
	}
}
