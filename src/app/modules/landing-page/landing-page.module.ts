import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { LandingPageRoutingModule } from './landing-page-routing.module';
import { LandingPageWrapperComponent } from './landing-page-wrapper/landing-page-wrapper.component';
import { JobPostSmallCardComponent } from './landing-page-wrapper/job-post-small-card/job-post-small-card.component';
import { JobsList } from './components/jobs-list';
import { UserCardMenu } from './components/user-card-menu';
import { Logo } from './components/logo';
import { Carousel } from './components/carousel';
import { LanguageSelector } from './components/language-selector';

@NgModule({
	declarations: [LandingPageWrapperComponent, JobPostSmallCardComponent],
	imports: [CommonModule, LandingPageRoutingModule, SharedModule],
	providers: [JobsList, UserCardMenu, Logo, Carousel, LanguageSelector],
})
export class LandingPageModule {}
