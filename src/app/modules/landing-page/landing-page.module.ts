import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { LandingPageRoutingModule } from './landing-page-routing.module';
import { LandingPageWrapperComponent } from './landing-page-wrapper/landing-page-wrapper.component';
import { JobPostSmallCardComponent } from './components/job-post-small-card/job-post-small-card.component';
import { DynamicPageContentViewerComponent } from './dynamic-content-viewer';
import { NgbCarouselModule, NgbCollapseModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { CarouselComponent } from './components/carousel/carousel.component';
import { LoginBarComponent } from './components/login-bar/login-bar.component';
import { BurgerMenuComponent } from './components/burger-menu/burger-menu.component';
import { QuickSearchBoxComponent } from '@shared/components/quick-search-box/quick-search-box.component';
import { JobPostDropDownValuesCardComponent } from './job-post-dropdown-values-card/job-post-dropdown-values-card.component';
import { JobPostsSliderComponent } from './components/job-posts-slider/job-posts-slider.component';
import { JobPostApplicationStatusComponent } from './components/job-post-application-status/job-post-application-status.component';
import { AgePipe } from '@shared/pipes/age.pipe';

@NgModule({
	declarations: [
		LandingPageWrapperComponent,
		JobPostSmallCardComponent,
		DynamicPageContentViewerComponent,
		CarouselComponent,
		LoginBarComponent,
		BurgerMenuComponent,
		QuickSearchBoxComponent,
		JobPostDropDownValuesCardComponent,
		JobPostsSliderComponent,
		JobPostApplicationStatusComponent,
	],
	imports: [
		CommonModule,
		LandingPageRoutingModule,
		SharedModule,
		NgbCarouselModule,
		NgbCollapseModule,
		NgbTooltipModule,
	],
	exports: [DynamicPageContentViewerComponent],
	providers: [AgePipe],
})
export class LandingPageModule {}
