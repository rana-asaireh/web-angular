import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Applicant } from '@shared/models/applicant';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Stage } from '@shared/models/stages.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { STAGE_ORDER } from '@shared/constants/stages';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-move-candidate-to-previous-stage-modal',
	templateUrl: './move-candidate-to-previous-stage-modal.component.html',
	styleUrls: ['./move-candidate-to-previous-stage-modal.component.scss'],
})
export class MoveCandidateToPreviousStageModalComponent implements OnInit {
	@Input() jobDetails!: JobPost | JobPostGETModel;
	@Input() applicantData!: Applicant;
	@Output() closeModal = new EventEmitter<any>();
	modalHeader = '';
	modalBody = '';
	warningMessage = '';
	previousStage!: Stage;
	isLoading = false;
	cuurentLanguage = '';

	constructor(
		private translateService: TranslateService,
		private toastService: ToastService,
		private talentAcquisitionService: TalentAcquisitionService,
		private modal: NgbActiveModal,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.getPreviousStage();
		this.getModalDataDependsOnLang();
	}

	getPreviousStage(): void {
		let currentStageIndex = -1;
		this.cuurentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		if (this.applicantData) {
			currentStageIndex = this.jobDetails.stages_clone.findIndex(
				stage => stage._id === this.applicantData.current_stage.stage._id,
			);
			this.previousStage = this.jobDetails.stages_clone[currentStageIndex - 1];
		}
	}

	canMoveCandidate(): boolean {
		return (
			this.applicantData.current_stage.stage.order !== STAGE_ORDER.APPLIED &&
			this.applicantData.current_stage.stage.order !== STAGE_ORDER.REVIEWED
		);
	}

	getModalDataDependsOnLang(): void {
		if (this.cuurentLanguage === LANGUAGE.AR.toUpperCase()) {
			this.getModalData('next_stage');
		} else {
			this.getModalData('previous_stage');
		}
	}

	getModalData(stageKey: string): void {
		this.modalHeader = this.translateService.instant('talent_acquisition.back_to_stage_confirmation_popup_header', {
			[stageKey]: this.previousStage?.translations?.[this.cuurentLanguage].name || this.previousStage.name,
		});
		this.modalBody = this.translateService.instant('talent_acquisition.back_to_stage_confirmation_popup_body', {
			[stageKey]: this.previousStage?.translations?.[this.cuurentLanguage].name || this.previousStage.name,
		});
		this.warningMessage = this.translateService.instant('talent_acquisition.back_to_stage_warning_msg');
	}

	closeModalFunction(): void {
		this.closeModal.emit();
		this.modal.dismiss(false);
	}

	onSubmit(): void {
		this.isLoading = true;
		this.talentAcquisitionService.backToStage(this.applicantData._id, this.previousStage._id).subscribe(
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
			},
			() => {
				this.isLoading = false;
			},
		);
	}
}
