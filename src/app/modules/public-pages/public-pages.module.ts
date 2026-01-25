import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PublicPagesRoutingModule } from './public-pages-routing.module';
import { SharedModule } from '@shared/shared.module';
import { JobsModule } from '../job-seeker/jobs/jobs.module';
import { FillSurveyComponent } from './fill-survey/fill-survey.component';
import { SurveyBuilderModule } from '../admin/survey-builder/survey-builder.module';
import { QuickSharedApproveComponent } from './quick-shared-approve/quick-shared-approve.component';
import { SharedApproveJobInfoComponent } from './quick-shared-approve/components/shared-approve-job-info/shared-approve-job-info.component';
import { SharedApproveOfferInfoComponent } from './quick-shared-approve/components/shared-approve-offer-info/shared-approve-offer-info.component';
import { SharedActionDataComponent } from './quick-shared-approve/components/shared-action-data/shared-action-data.component';
import { SharedApprverApproverInfoComponent } from './quick-shared-approve/components/shared-approve-approver-info/shared-approve-approver-info.component';
import { JobsV2Module } from '@v2/jobs-v2/jobs-v2.module';
import { CareerFairEventRegistrationComponent } from './career-fair-event-registration/career-fair-event-registration.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { PublicAllJobsComponent } from './public-all-jobs/public-all-jobs.component';
import { JobsSharedOffersV2Module } from '@v2/jobs-v2/jobs-shared-offers/jobs-shared-offers-v2.module';
import { ProfileV2Module } from '@v2/profile-v2/profile-v2.module';
import { SharedApproveInterviewComponent } from './quick-shared-approve/components/shared-approve-interview/shared-approve-interview.component';
import { ManPowerPlanModule } from '../admin/man-power-plan/man-power-plan.module';
import { SharedApproveProfileInfoComponent } from './quick-shared-approve/components/shared-approve-profile-info/shared-approve-profile-info.component';
import { SharedApproveOnsiteInvitationOfferComponent } from './quick-shared-approve/components/shared-approve-onsite-invitation-offer/shared-approve-onsite-invitation-offer.component';
import { SwitchToDelegatedUserRolesComponent } from '@v2/delegation/components/switch-to-delegated-user-roles/switch-to-delegated-user-roles.component';
import { ReferenceCheckFeedbackFormComponent } from './reference-check-feedback-form/reference-check-feedback-form.component';
import { EducationInformationEasyApprovalSchemaComponent } from './quick-shared-approve/components/easy-approval-education-information/education-information-easy-approval-schema.component';
import { AdminAccessRequestInfoComponent } from '../v2/admin-access-requests/components/admin-access-request-info/admin-access-request-info.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FileViewerComponent } from './quick-shared-approve/components/shared-action-data/file-viewer/file-viewer.component';
import { SharedEvaluationFormPreviewComponent } from './quick-shared-approve/components/shared-action-data/shared-evaluation-form-preview/shared-evaluation-form-preview.component';
import { SharedEvaluationFormItemPreviewComponent } from './quick-shared-approve/components/shared-action-data/shared-evaluation-form-item-preview/shared-evaluation-form-item-preview.component';
import { EvaluationFormModule } from '@modules/admin/evaluation-form/evaluation-form.module';

@NgModule({
	declarations: [
		FillSurveyComponent,
		QuickSharedApproveComponent,
		SharedApproveJobInfoComponent,
		SharedApproveOfferInfoComponent,
		SharedActionDataComponent,
		SharedApprverApproverInfoComponent,
		CareerFairEventRegistrationComponent,
		PublicAllJobsComponent,
		SharedApproveInterviewComponent,
		SharedApproveProfileInfoComponent,
		SharedApproveOnsiteInvitationOfferComponent,
		SwitchToDelegatedUserRolesComponent,
		ReferenceCheckFeedbackFormComponent,
		EducationInformationEasyApprovalSchemaComponent,
		AdminAccessRequestInfoComponent,
		FileViewerComponent,
		SharedEvaluationFormPreviewComponent,
		SharedEvaluationFormItemPreviewComponent,
	],
	imports: [
		CommonModule,
		PublicPagesRoutingModule,
		JobsV2Module,
		SharedModule,
		JobsModule,
		SurveyBuilderModule,
		NgbTooltipModule,
		JobsSharedOffersV2Module,
		ProfileV2Module,
		ManPowerPlanModule,
		ProfileV2Module,
		FormsModule,
		ReactiveFormsModule,
		EvaluationFormModule,
	],
})
export class PublicPagesModule {}
