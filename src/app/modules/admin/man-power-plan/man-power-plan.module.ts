import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ManPowerPlanRoutingModule } from './man-power-plan-routing.module';
import { JobPostsListComponent } from './job-posts-list/job-posts-list.component';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ReactiveFormsModule } from '@angular/forms';
import { JobPostItemComponent } from './job-posts-list/job-post-item/job-post-item.component';
import { InfoSectionComponent } from './job-posts-list/job-post-item/info-section/info-section.component';
import { JobPostDetailsComponent } from './job-posts-list/job-post-item/job-post-details/job-post-details.component';
import { JobPostApproversComponent } from './job-posts-list/job-post-item/job-post-approvers/job-post-approvers.component';
import { JobPostStatusComponent } from './job-posts-list/job-post-item/job-post-status/job-post-status.component';
import { JobPostItemWrapperComponent } from './job-posts-list/job-post-item-wrapper/job-post-item-wrapper.component';
import { PublishedPostWrapperComponent } from './job-posts-list/published-post-wrapper/published-post-wrapper.component';
import { PublishedPostItemComponent } from './job-posts-list/published-post-wrapper/published-post-item/published-post-item.component';
import { JobPostDetailsPageComponent } from './job-posts-list/job-post-details-page/job-post-details-page.component';
import { ReasonForRejectionComponent } from './job-posts-list/reason-for-rejection/reason-for-rejection.component';
import { ScheduledInterviewsComponent } from './job-posts-list/scheduled-interviews/scheduled-interviews.component';
import { ScheduledInterviewItemComponent } from './job-posts-list/scheduled-interviews/scheduled-interview-item/scheduled-interview-item.component';
import { SharedApplicationsListComponent } from './job-posts-list/shared-applications-list/shared-applications-list.component';
import { SharedApplicationItemComponent } from './job-posts-list/shared-applications-list/shared-application-item/shared-application-item.component';
import { TalentAcquisitionModule } from '../talent-acquisition/talent-acquisition.module';
import { NominatedCandidateItemComponent } from './job-posts-list/published-post-wrapper/published-post-item/nominated-candidate-item/nominated-candidate-item.component';
import { JobSubmitComponent } from './job-posts-list/job-submit/job-submit/job-submit.component';
import { VacancySubmitFormComponent } from './job-posts-list/job-submit/job-submit-form/job-submit-form.component';
import { JobPostNominationFormComponent } from './job-posts-list/job-submit/job-post-nomination-form/job-post-nomination-form.component';
import { JobPostFieldComponent } from './job-posts-list/job-submit/job-post-field/job-post-field.component';
import { NominatedCandidateItemWrapperComponent } from './job-posts-list/job-submit/job-post-nomination-form/nominated-candidate-item-wrapper/nominated-candidate-item-wrapper.component';
import { HiringManagerEvaluationResultsComponent } from './job-posts-list/shared-applications-list/shared-application-item/hiring-manager-evaluation-results/hiring-manager-evaluation-results.component';
import { SharedApplicationItemStatusComponent } from './job-posts-list/shared-applications-list/shared-application-item/shared-application-item-status/shared-application-item-status.component';
import { CopyJobPostModalComponent } from './job-posts-list/job-actions/copy-job-post-modal/copy-job-post-modal.component';
import { JobPostImportComponent } from './job-posts-list/job-post-import/job-post-import.component';
import { JobPostImportModalComponent } from './job-posts-list/job-post-import/job-post-import-modal/job-post-import-modal.component';
import { JobStageListComponent } from './job-posts-list/job-submit/job-stage-list/job-stage-list.component';
import { ShareWithJobProvidersModalComponent } from './job-posts-list/share-with-job-providers-modal/share-with-job-providers-modal.component';
import { ShareJobWithProviderResponseModalComponent } from './job-posts-list/share-job-with-provider-response-modal/share-job-with-provider-response-modal.component';
import { CloseJobPostModalComponent } from './job-posts-list/close-job-post-modal/close-job-post-modal.component';
import { JobPostSelectionComponent } from './job-posts-list/job-post-item-wrapper/job-post-selection/job-post-selection.component';
import { AdvancedSharedApplicantsComponent } from './job-posts-list/shared-applications-advanced-list/advanced-shared-applications-list.component';
import { JobRequisitionFormComponent } from './job-posts-list/job-actions/job-requisition-form/job-requisition-form.component';
import { AddRecruiterModalComponent } from './job-posts-list/job-post-item/add-recruiter-modal/add-recruiter-modal.component';
import { AcceptProfileModalComponent } from '../../../shared/components/accept-profile-modal/accept-profile-modal.component';

const exportsComponents = [
	JobPostsListComponent,
	JobPostFieldComponent,
	JobPostItemComponent,
	InfoSectionComponent,
	JobPostDetailsComponent,
	JobPostApproversComponent,
	JobPostStatusComponent,
	JobPostItemWrapperComponent,
	JobPostSelectionComponent,
	PublishedPostWrapperComponent,
	PublishedPostItemComponent,
	JobPostDetailsPageComponent,
	ReasonForRejectionComponent,
	ScheduledInterviewsComponent,
	ScheduledInterviewItemComponent,
	SharedApplicationsListComponent,
	SharedApplicationItemComponent,
	JobPostNominationFormComponent,
	NominatedCandidateItemComponent,
	JobSubmitComponent,
	VacancySubmitFormComponent,
	NominatedCandidateItemWrapperComponent,
	HiringManagerEvaluationResultsComponent,
	SharedApplicationItemStatusComponent,
	CopyJobPostModalComponent,
	JobPostImportComponent,
	JobPostImportModalComponent,
	JobStageListComponent,
	ShareWithJobProvidersModalComponent,
	ShareJobWithProviderResponseModalComponent,
	CloseJobPostModalComponent,
	AdvancedSharedApplicantsComponent,
	JobRequisitionFormComponent,
	AddRecruiterModalComponent,
	AcceptProfileModalComponent,
];

@NgModule({
	declarations: [
		JobPostsListComponent,
		JobPostFieldComponent,
		JobPostItemComponent,
		InfoSectionComponent,
		JobPostDetailsComponent,
		JobPostApproversComponent,
		JobPostStatusComponent,
		JobPostItemWrapperComponent,
		JobPostSelectionComponent,
		PublishedPostWrapperComponent,
		PublishedPostItemComponent,
		JobPostDetailsPageComponent,
		ReasonForRejectionComponent,
		ScheduledInterviewsComponent,
		ScheduledInterviewItemComponent,
		SharedApplicationsListComponent,
		SharedApplicationItemComponent,
		JobPostNominationFormComponent,
		NominatedCandidateItemComponent,
		JobSubmitComponent,
		VacancySubmitFormComponent,
		NominatedCandidateItemWrapperComponent,
		HiringManagerEvaluationResultsComponent,
		SharedApplicationItemStatusComponent,
		CopyJobPostModalComponent,
		JobPostImportComponent,
		JobPostImportModalComponent,
		JobStageListComponent,
		ShareWithJobProvidersModalComponent,
		ShareJobWithProviderResponseModalComponent,
		CloseJobPostModalComponent,
		AdvancedSharedApplicantsComponent,
		JobRequisitionFormComponent,
		AddRecruiterModalComponent,
		AcceptProfileModalComponent,
	],
	imports: [
		CommonModule,
		ManPowerPlanRoutingModule,
		SharedModule,
		NgbModule,
		ReactiveFormsModule,
		TalentAcquisitionModule,
	],
	exports: exportsComponents,
})
export class ManPowerPlanModule {}
