import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardRoutingModule } from './dashboard-routing.module';
import { JobAnalyticsModule } from './components/job-analytics/job-analytics/job-analytics.module';
import { DashboardV2WrapperComponent } from './dashboard-v2-wrapper/dashboard-v2-wrapper.component';

@NgModule({
	declarations: [DashboardV2WrapperComponent],
	imports: [CommonModule, DashboardRoutingModule, JobAnalyticsModule],
})
export class DashboardV2Module {}
