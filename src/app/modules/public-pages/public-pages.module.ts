import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PublicPagesRoutingModule } from './public-pages-routing.module';
import { SharedModule } from '@shared/shared.module';
import { JobsModule } from '../job-seeker/jobs/jobs.module';
import { PublicJobsListComponent } from './public-jobs-list/public-jobs-list.component';
import { LandingPageWrapperComponent } from './landing-page-wrapper/landing-page-wrapper.component';
import { JobPostSmallCardComponent } from './landing-page-wrapper/job-post-small-card/job-post-small-card.component';

@NgModule({
	declarations: [PublicJobsListComponent, LandingPageWrapperComponent, JobPostSmallCardComponent],
	imports: [CommonModule, PublicPagesRoutingModule, SharedModule, JobsModule],
})
export class PublicPagesModule {}
