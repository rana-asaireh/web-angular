import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobsRoutingModule } from './jobs-routing.module';
import { JobsComponent } from './jobs.component';
import { AllJobsComponent } from './all-jobs/all-jobs.component';
import { JobsListComponent } from './jobs-list/jobs-list.component';
import { JobListItemComponent } from './jobs-list/job-list-item/job-list-item.component';
import { SharedModule } from '@shared/shared.module';

@NgModule({
	declarations: [JobsComponent, AllJobsComponent, JobsListComponent, JobListItemComponent],
	imports: [CommonModule, JobsRoutingModule, SharedModule],
})
export class JobsModule {}
