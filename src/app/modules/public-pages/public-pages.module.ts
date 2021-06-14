import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PublicPagesRoutingModule } from './public-pages-routing.module';
import { SharedModule } from '@shared/shared.module';
import { JobsModule } from '../job-seeker/jobs/jobs.module';
import { PublicJobsListComponent } from './public-jobs-list/public-jobs-list.component';

@NgModule({
	declarations: [PublicJobsListComponent],
	imports: [CommonModule, PublicPagesRoutingModule, SharedModule, JobsModule],
})
export class PublicPagesModule {}
