import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardRoutingModule } from './dashboard-routing.module';
import { DashboardWrapperComponent } from './dashboard-wrapper/dashboard-wrapper.component';
import { AdvancedSearchComponent } from './dashboard-wrapper/advanced-search/advanced-search.component';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';
import { AcquisitionStatisticsComponent } from './dashboard-wrapper/acquisition-statistics/acquisition-statistics.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { JobDetailsComponent } from './dashboard-wrapper/job-details/job-details.component';
import { ApplicationDetailsComponent } from './dashboard-wrapper/application-details/application-details.component';
import { AgePipe } from '@shared/pipes/age.pipe';
import { DashboardService } from './service/dashboard.service';

@NgModule({
	declarations: [
		DashboardWrapperComponent,
		AdvancedSearchComponent,
		AcquisitionStatisticsComponent,
		JobDetailsComponent,
		ApplicationDetailsComponent,
	],
	imports: [
		CommonModule,
		DashboardRoutingModule,
		SharedModule,
		ReactiveFormsModule,
		AnalyticsModule,
		NgbTooltipModule,
	],
	providers: [AgePipe, DashboardService],
})
export class DashboardModule {}
