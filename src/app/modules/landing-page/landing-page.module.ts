import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { LandingPageRoutingModule } from './landing-page-routing.module';
import { LandingPageWrapperComponent } from './landing-page-wrapper/landing-page-wrapper.component';
import { JobPostSmallCardComponent } from './components/job-post-small-card/job-post-small-card.component';
import { ContentViewerComponent, EmbeddedComponents } from './dynamic-content-viewer';
import { NgbCarouselModule } from '@ng-bootstrap/ng-bootstrap';
import { CarouselComponent } from './components/carousel/carousel.component';
import { LoginBarComponent } from './components/login-bar/login-bar.component';

@NgModule({
	declarations: [
		LandingPageWrapperComponent,
		JobPostSmallCardComponent,
		ContentViewerComponent,
		CarouselComponent,
		LoginBarComponent,
	],
	imports: [CommonModule, LandingPageRoutingModule, SharedModule, NgbCarouselModule],
	providers: [EmbeddedComponents],
})
export class LandingPageModule {}
