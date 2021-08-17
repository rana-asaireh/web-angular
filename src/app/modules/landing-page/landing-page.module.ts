import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { LandingPageRoutingModule } from './landing-page-routing.module';
import { LandingPageWrapperComponent } from './landing-page-wrapper/landing-page-wrapper.component';
import { JobPostSmallCardComponent } from './landing-page-wrapper/job-post-small-card/job-post-small-card.component';
import { NgbCarouselModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
	declarations: [LandingPageWrapperComponent, JobPostSmallCardComponent],
	imports: [CommonModule, LandingPageRoutingModule, SharedModule, SharedModule, NgbCarouselModule],
})
export class LandingPageModule {}
