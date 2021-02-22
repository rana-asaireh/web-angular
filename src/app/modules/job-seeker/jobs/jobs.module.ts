import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobsRoutingModule } from './jobs-routing.module';
import { JobsComponent } from './jobs.component';
import { AllJobsComponent } from './all-jobs/all-jobs.component';

@NgModule({
	declarations: [JobsComponent, AllJobsComponent],
	imports: [CommonModule, JobsRoutingModule],
})
export class JobsModule {}
