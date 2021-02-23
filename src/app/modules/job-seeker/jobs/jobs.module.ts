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
import { EmployerFeedbackComponent } from './my-jobs/employer-feedback/employer-feedback.component';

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
		EmployerFeedbackComponent,
	],
	imports: [CommonModule, JobsRoutingModule, SharedModule, NgbNavModule, NgbCollapseModule],
})
export class JobsModule {}
