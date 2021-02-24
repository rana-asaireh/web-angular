import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobsRoutingModule } from './jobs-routing.module';
import { JobsComponent } from './jobs.component';
import { AllJobsComponent } from './all-jobs/all-jobs.component';
import { JobsListComponent } from './jobs-list/jobs-list.component';
import { JobListItemComponent } from './jobs-list/job-list-item/job-list-item.component';
import { SharedModule } from '@shared/shared.module';
import { JobDetailsComponent } from './job-details/job-details.component';
import { InterviewsComponent } from './interviews/interviews.component';
import { NgbCollapseModule, NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { MyJobsComponent } from './my-jobs/my-jobs.component';
import { MyJobItemComponent } from './my-jobs/my-job-item/my-job-item.component';
import { MyJobsStatisticsComponent } from './my-jobs/my-jobs-statistics/my-jobs-statistics.component';
import { MyJobSelectedStageComponent } from './my-jobs/my-job-selected-stage/my-job-selected-stage.component';
import { MyJobOfferStageComponent } from './my-jobs/my-job-offer-stage/my-job-offer-stage.component';
import { MyJobInterviewStageComponent } from './my-jobs/my-job-interview-stage/my-job-interview-stage.component';

@NgModule({
	declarations: [
		JobsComponent,
		AllJobsComponent,
		JobsListComponent,
		JobListItemComponent,
		JobDetailsComponent,
		InterviewsComponent,
		MyJobsComponent,
		MyJobItemComponent,
		MyJobsStatisticsComponent,
		MyJobSelectedStageComponent,
		MyJobOfferStageComponent,
		MyJobInterviewStageComponent,
	],
	imports: [CommonModule, JobsRoutingModule, SharedModule, NgbNavModule, NgbCollapseModule],
})
export class JobsModule {}
