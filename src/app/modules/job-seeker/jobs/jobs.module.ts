import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { JobsRoutingModule } from './jobs-routing.module';
import { JobsComponent } from './jobs.component';
import { AllJobsComponent } from './all-jobs/all-jobs.component';
import { JobListItemComponent } from './job-list-item/job-list-item.component';
import { SharedModule } from '@shared/shared.module';
import { JobDetailsComponent } from './job-details/job-details.component';
import { NgbCollapseModule, NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { MyJobsComponent } from './my-jobs/my-jobs.component';
import { MyJobItemComponent } from './my-jobs/my-job-item/my-job-item.component';
import { MyJobsStatisticsComponent } from './my-jobs/my-jobs-statistics/my-jobs-statistics.component';
import { MyJobSelectedStageComponent } from './my-jobs/my-job-selected-stage/my-job-selected-stage.component';
import { MyJobOfferStageComponent } from './my-jobs/my-job-offer-stage/my-job-offer-stage.component';
import { MyJobInterviewStageComponent } from './my-jobs/my-job-interview-stage/my-job-interview-stage.component';
import { EmployerFeedbackComponent } from './my-jobs/employer-feedback/employer-feedback.component';
import { EmployerCommentsComponent } from './my-jobs/employer-comments/employer-comments.component';
import { DocumentDetailsComponent } from './my-jobs/my-job-selected-stage/document-details/document-details.component';
import { TalentAcquisitionModule } from '../../admin/talent-acquisition/talent-acquisition.module';
import { SuggestedJobsComponent } from './suggested-jobs/suggested-jobs.component';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';
import { SuggestedJobItemComponent } from './suggested-jobs/suggested-job-item/suggested-job-item.component';
import { JobQuestionnaireModalComponent } from './job-questionnaire-modal/job-questionnaire-modal.component';
import { MyJobAssessmentStageComponent } from './my-jobs/my-job-assessment-stage/my-job-assessment-stage.component';

@NgModule({
	declarations: [
		JobsComponent,
		AllJobsComponent,
		JobListItemComponent,
		JobDetailsComponent,
		MyJobsComponent,
		MyJobItemComponent,
		MyJobsStatisticsComponent,
		MyJobSelectedStageComponent,
		MyJobOfferStageComponent,
		MyJobInterviewStageComponent,
		EmployerFeedbackComponent,
		EmployerCommentsComponent,
		DocumentDetailsComponent,
		SuggestedJobsComponent,
		SuggestedJobItemComponent,
		JobQuestionnaireModalComponent,
		MyJobAssessmentStageComponent,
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
	],
	exports: [JobListItemComponent, AllJobsComponent],
})
export class JobsModule {}
