import { NgModule } from '@angular/core';
import { JobRequisitionsComponent } from './job-requisitions.component';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';
import { SharedModule } from '@shared/shared.module';
import { CommonModule } from '@angular/common';
import { SharedAnalyticsModule } from '../shared-analytics/shared-analytics-module.module';

@NgModule({
	declarations: [JobRequisitionsComponent],
	imports: [CommonModule, SharedModule, AnalyticsModule, SharedAnalyticsModule],
})
export class JobRequisitionsModule {}
