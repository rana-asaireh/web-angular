import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ApplicantActionsListComponent } from './components/applicant-actions-list/applicant-actions-list.component';
import { TagsModalComponent } from './components/action-modals/tags-modal/tags-modal.component';
import { ShortToJobModalComponent } from './components/action-modals/short-to-job-modal/short-to-job-modal.component';
import { ProfileVideoModalComponent } from './components/action-modals/profile-video-modal/profile-video-modal.component';
import { AddToFolderModalComponent } from './components/action-modals/add-to-folder-modal/add-to-folder-modal.component';
import { RatingModalComponent } from './components/action-modals/rating-modal/rating-modal.component';
import { MoveCandidateToPreviousStageModalComponent } from './components/action-modals/move-candidate-to-previous-stage-modal/move-candidate-to-previous-stage-modal.component';
import { MoveCandidateToNextStageModalComponent } from './components/action-modals/move-candidate-to-next-stage-modal/move-candidate-to-next-stage-modal.component';
import { InviteCandidateToJobModalComponent } from './components/action-modals/invite-candidate-to-job-modal/invite-candidate-to-job-modal.component';
import { CandidateHistoryModalComponent } from './components/action-modals/candidate-history-modal/candidate-history-modal.component';
import { ApplyToJobModalComponent } from './components/action-modals/apply-to-job-modal/apply-to-job-modal.component';
import { AddRankModalComponent } from './components/action-modals/add-rank-modal/add-rank-modal.component';
import { AcceptRejectInterviewModalComponent } from './components/action-modals/accept-reject-interview-modal/accept-reject-interview-modal.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbButtonsModule, NgbCollapseModule, NgbModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { JobSeekerModule } from 'src/app/modules/job-seeker/job-seeker.module';
import { CandidateHistoryItemComponent } from './components/action-modals/candidate-history-modal/candidate-history-item/candidate-history-item.component';
import { ConfirmRankModalComponent } from './components/action-modals/add-rank-modal/confirm-rank-modal/confirm-rank-modal.component';
import { ApplicationDocumentsModalComponent } from 'src/app/modules/admin/talent-acquisition/application-page/application-sub-stages/application-documents/application-documents-modal.component';
import { CourseApplicationDocumentsModalComponent } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/course-application-documents/course-application-documents.component';
import { ApplicationDocumentsListComponent } from 'src/app/modules/admin/talent-acquisition/application-page/application-sub-stages/application-documents/application-documents-list/application-documents-list.component';
import { CcStakeholderModule } from '@modules/v2/cc-stakeholder/stakeholder.module';
import { SalaryScaleModule } from '@v2/salary-scale/salary-scale.module';
import { EditApproversModalComponent } from './components/action-modals/edit-approvers-modal/edit-approvers-modal.component';
import { EditApproversCategoryComponent } from './components/action-modals/edit-approvers-modal/components/category-approvers/edit-approvers-category.component';
import { EditApproversCheckItemComponent } from './components/action-modals/edit-approvers-modal/components/check-list-item-approvers/edit-approvers-checkitem.component';
import { EditApproversApproverItemComponent } from './components/action-modals/edit-approvers-modal/components/approver-item/edit-approvers-approver-item.component';
import { CandidateHistoryInfoModule } from './components/action-modals/candidate-history-modal/candidate-history-info/candidate-history-info.module';

const declarations = [
	ApplicantActionsListComponent,
	RatingModalComponent,
	ProfileVideoModalComponent,
	TagsModalComponent,
	AddToFolderModalComponent,
	ShortToJobModalComponent,
	MoveCandidateToPreviousStageModalComponent,
	MoveCandidateToNextStageModalComponent,
	InviteCandidateToJobModalComponent,
	CandidateHistoryModalComponent,
	ApplyToJobModalComponent,
	AddRankModalComponent,
	AcceptRejectInterviewModalComponent,
	CandidateHistoryItemComponent,
	ConfirmRankModalComponent,
	ApplicationDocumentsModalComponent,
	CourseApplicationDocumentsModalComponent,
	ApplicationDocumentsListComponent,
	EditApproversModalComponent,
	EditApproversCategoryComponent,
	EditApproversCheckItemComponent,
	EditApproversApproverItemComponent,
];

@NgModule({
	declarations: [declarations],
	imports: [
		CommonModule,
		SharedModule,
		FormsModule,
		ReactiveFormsModule,
		SharedModule,
		NgbModule,
		TranslateModule,
		NgbTooltipModule,
		JobSeekerModule,
		NgbCollapseModule,
		NgbButtonsModule,
		CcStakeholderModule,
		SalaryScaleModule,
		CandidateHistoryInfoModule,
	],
	exports: [declarations],
})
export class ApplicantActionsModule {}
