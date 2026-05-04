import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { JobsRoutingModule } from './jobs-routing.module';
import { JobsComponent } from './jobs.component';
import { JobListItemComponent } from './job-list-item/job-list-item.component';
import { SharedModule } from '@shared/shared.module';
import { JobDetailsComponent } from './job-details/job-details.component';
import { NgbCollapseModule, NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { MyJobItemComponent } from './my-jobs/my-job-item/my-job-item.component';
import { MyJobsStatisticsComponent } from './my-jobs/my-jobs-statistics/my-jobs-statistics.component';
import { MyJobSelectedStageComponent } from './my-jobs/my-job-selected-stage/my-job-selected-stage.component';
import { MyJobOfferStageComponent } from './my-jobs/my-job-offer-stage/my-job-offer-stage.component';
import { EmployerFeedbackComponent } from './my-jobs/employer-feedback/employer-feedback.component';
import { EmployerCommentsComponent } from './my-jobs/employer-comments/employer-comments.component';
import { DocumentDetailsComponent } from './my-jobs/my-job-selected-stage/document-details/document-details.component';
import { TalentAcquisitionModule } from '../../admin/talent-acquisition/talent-acquisition.module';
import { SuggestedJobsComponent } from './suggested-jobs/suggested-jobs.component';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';
import { SuggestedJobItemComponent } from './suggested-jobs/suggested-job-item/suggested-job-item.component';
import { JobQuestionnaireModalComponent } from './job-questionnaire-modal/job-questionnaire-modal.component';
import { MyJobAssessmentStageComponent } from './my-jobs/my-job-assessment-stage/my-job-assessment-stage.component';
import { ManPowerPlanModule } from '../../admin/man-power-plan/man-power-plan.module';
import { JobDetailsV2Component } from '@v2/jobs-v2/job-details-v2/job-details-v2.component';
import { ApplicantActionsModule } from '@v2/applicant-v2/applicant-actions/applicant-actions.module';
import { PublicJobListItemComponent } from './public-job-list-item/public-job-list-item.component';
import { ShlIntegrationModule } from '@modules/v2/jobs-v2/shl-integration/shl-integration.module';
import { MyJobOfferOnsiteInvitationComponent } from '@modules/job-seeker/jobs/my-jobs/my-job-offer-stage/onsite-invitation/my-job-offer-onsite-invitation.component';
import { MyCourseItemComponent } from '@modules/v2/jobs-v2/my-course-item/my-course-item.component';
import { IconsModule } from 'src/app/tabler-icons.module';
import { MyCoursesStatisticsComponent } from './my-jobs/my-courses-statistics/my-courses-statistics.component';
import { MoyasarPaymentModalComponent } from '@shared/components/moyasar-payment-modal/moyasar-payment-modal.component';

@NgModule({
	declarations: [
		JobsComponent,
		JobListItemComponent,
		JobDetailsComponent,
		MyJobItemComponent,
		MyJobsStatisticsComponent,
		MyJobSelectedStageComponent,
		MyJobOfferStageComponent,
		MyJobOfferOnsiteInvitationComponent,
		EmployerFeedbackComponent,
		EmployerCommentsComponent,
		DocumentDetailsComponent,
		SuggestedJobsComponent,
		SuggestedJobItemComponent,
		JobQuestionnaireModalComponent,
		MyJobAssessmentStageComponent,
		JobDetailsV2Component,
		PublicJobListItemComponent,
		MyCourseItemComponent,
		MyCoursesStatisticsComponent,
		MoyasarPaymentModalComponent,
	],
	exports: [
		JobListItemComponent,
		MyJobItemComponent,
		MyJobsStatisticsComponent,
		JobDetailsComponent,
		PublicJobListItemComponent,
		MyCourseItemComponent,
		MyCoursesStatisticsComponent,
	],
	imports: [
		CommonModule,
		JobsRoutingModule,
		SharedModule,
		NgbNavModule,
		NgbCollapseModule,
		ReactiveFormsModule,
		NgbModule,
		TalentAcquisitionModule,
		AnalyticsModule,
		ManPowerPlanModule,
		ApplicantActionsModule,
		ShlIntegrationModule,
		IconsModule,
	],
})
export class JobsModule {}
