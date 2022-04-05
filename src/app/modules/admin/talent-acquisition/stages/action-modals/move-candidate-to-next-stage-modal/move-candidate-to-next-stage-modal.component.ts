import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { JobPost } from '@shared/models/job-post-item.model';
import { Applicant } from '@shared/models/applicant';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { Stage } from '@shared/models/stages.model';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { TranslateFieldService } from '@shared/services/translations/translate-field.service';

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

	constructor(
		private translateService: TranslateService,
		private toastService: ToastService,
		private talentAcquisitionService: TalentAcquisitionService,
		private translateFieldService: TranslateFieldService,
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
	}

	translateField(item: any, key: string): string {
		return this.translateFieldService.translateField(item, key);
	}

	getModalData(): void {
		this.modalHeader = this.translateService.instant('talent_acquisition.move_to_stage_confirmation_popup_header', {
			next_stage: this.translateField(this.nextStage, 'name'),
		});
		this.modalBody = this.translateService.instant('talent_acquisition.move_to_stage_confirmation_popup_body', {
			next_stage: this.translateField(this.nextStage, 'name'),
		});
	}

	onSubmit(): void {
		this.isLoading = true;
		this.talentAcquisitionService.moveToStage(this.applicantData._id, this.nextStage._id).subscribe(
			() => {
				this.toastService.show(
					this.translateService.instant('talent_acquisition.candidate_moved_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
				this.closeModal.emit();
				this.candidateMovedToNextStage.emit();
			},
			() => {
				this.isLoading = false;
			},
		);
	}
}
