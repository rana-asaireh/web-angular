import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { JobAnalyticsComponent } from './job-analytics/job-analytics.component';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';
import { SharedAnalyticsModule } from '../shared-analytics/shared-analytics-module.module';
import { JobAnalyticsRoutingModule } from './job-analytics-routing.module';

@NgModule({
	declarations: [JobAnalyticsComponent],
	imports: [CommonModule, JobAnalyticsRoutingModule, SharedModule, AnalyticsModule, SharedAnalyticsModule],
})
export class JobAnalyticsModule {}
