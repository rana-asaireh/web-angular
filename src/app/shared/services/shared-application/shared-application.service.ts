import { Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ChecklistWithUploadActionHistoryModalComponent } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-history-modal/checklist-with-upload-action-history-modal.component';
import { Applicant } from '@shared/models/applicant';
import { Stage } from '@shared/models/stages.model';

@Injectable({
	providedIn: 'root',
})
export class SharedApplicationService {
	constructor(private modalService: NgbModal) {}

	openOnboardingModal({
		applicant,
		isCompletedSharedApplicant,
		currentStage,
	}: {
		applicant: Applicant;
		isCompletedSharedApplicant: boolean;
		currentStage: Stage;
	}): void {
		const modal = this.modalService.open(ChecklistWithUploadActionHistoryModalComponent, {
			size: 'xl',
		});
		modal.componentInstance.editableMode = !isCompletedSharedApplicant;
		modal.componentInstance.currentStage = currentStage;
		modal.componentInstance.status = isCompletedSharedApplicant ? 'completed' : 'pending';
		modal.componentInstance.application = applicant;
		modal.componentInstance.withFilteration = true;
		modal.componentInstance.jobPost = applicant.job_post;
		modal.result.then(
			() => {},
			() => {},
		);
	}
}
