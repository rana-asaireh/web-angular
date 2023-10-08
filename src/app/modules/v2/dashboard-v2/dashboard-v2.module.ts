import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardRoutingModule } from './dashboard-routing.module';
import { JobAnalyticsModule } from './components/job-analytics/job-analytics/job-analytics.module';

@NgModule({
	declarations: [],
	imports: [CommonModule, DashboardRoutingModule, JobAnalyticsModule],
})
export class DashboardV2Module {}
