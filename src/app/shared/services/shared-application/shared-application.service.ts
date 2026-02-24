import { Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ChecklistWithUploadActionHistoryModalComponent } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-history-modal/checklist-with-upload-action-history-modal.component';
import { Applicant } from '@shared/models/applicant';
import { Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';

@Injectable({
	providedIn: 'root',
})
export class SharedApplicationService {
	constructor(private modalService: NgbModal, private currentUserService: CurrentUserService) {}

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

	applicationHiringProcessAccess(): boolean {
		return (
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isSiteEmployer() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_VIEW_JOB_APPLICATION) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER)
		);
	}
}
