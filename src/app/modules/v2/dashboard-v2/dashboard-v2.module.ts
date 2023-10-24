import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardRoutingModule } from './dashboard-routing.module';
import { JobAnalyticsModule } from './components/job-analytics/job-analytics.module';
import { DashboardV2WrapperComponent } from './dashboard-v2-wrapper/dashboard-v2-wrapper.component';
import { SharedAnalyticsModule } from './components/shared-analytics/shared-analytics-module.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '@shared/shared.module';
import { TopKeywordsSearchedComponent } from './components/job-analytics/top-keywords-searched/top-keywords-searched.component';
import { AgePipe } from '@shared/pipes/age.pipe';

@NgModule({
	declarations: [DashboardV2WrapperComponent, TopKeywordsSearchedComponent],
	imports: [CommonModule, DashboardRoutingModule, SharedModule, JobAnalyticsModule, SharedAnalyticsModule, NgbModule],
	providers: [AgePipe],
})
export class DashboardV2Module {}
