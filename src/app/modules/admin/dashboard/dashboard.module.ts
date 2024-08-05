import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { AgePipe } from '@shared/pipes/age.pipe';
import { DashboardService } from './service/dashboard.service';

@NgModule({
	declarations: [],
	imports: [CommonModule, SharedModule, ReactiveFormsModule, AnalyticsModule, NgbTooltipModule],
	providers: [AgePipe, DashboardService],
})
export class DashboardModule {}
