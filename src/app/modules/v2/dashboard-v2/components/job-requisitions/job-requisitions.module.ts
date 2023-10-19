import { NgModule } from '@angular/core';
import { JobRequisitionsComponent } from './job-requisitions.component';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';
import { SharedModule } from '@shared/shared.module';
import { CommonModule } from '@angular/common';
import { SharedAnalyticsModule } from '../shared-analytics/shared-analytics-module.module';
import { JobRequisitionsRoutingModule } from './job-requisitions.-routing.module';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
	declarations: [JobRequisitionsComponent],
	imports: [
		CommonModule,
		JobRequisitionsRoutingModule,
		SharedModule,
		AnalyticsModule,
		SharedAnalyticsModule,
		NgbTooltipModule,
	],
})
export class JobRequisitionsModule {}
