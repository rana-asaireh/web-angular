import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { LandingPageRoutingModule } from './landing-page-routing.module';
import { LandingPageWrapperComponent } from './landing-page-wrapper/landing-page-wrapper.component';
import { JobPostSmallCardComponent } from './landing-page-wrapper/job-post-small-card/job-post-small-card.component';

@NgModule({
	declarations: [LandingPageWrapperComponent, JobPostSmallCardComponent],
	imports: [CommonModule, LandingPageRoutingModule, SharedModule, SharedModule],
})
export class LandingPageModule {}
