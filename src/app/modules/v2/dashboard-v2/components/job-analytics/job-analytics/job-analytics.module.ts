import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashBoardInfoCardComponent } from '../../shared-analytics/info-card/dashboard-info-card.component';
import { InfoWithIconComponent } from '../../shared-analytics/info-with-icon/info-with-icon.component';
import { GradientBarComponent } from '../../shared-analytics/gradient-bar/gradient-bar.component';
import { VersusBarComponent } from '../../shared-analytics/versus-bar/versus-bar.component';
import { SharedModule } from '@shared/shared.module';
import { JobAnalyticsComponent } from './job-analytics.component';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';

@NgModule({
	declarations: [
		JobAnalyticsComponent,
		DashBoardInfoCardComponent,
		InfoWithIconComponent,
		GradientBarComponent,
		VersusBarComponent,
	],
	imports: [CommonModule, SharedModule, AnalyticsModule],
})
export class JobAnalyticsModule {}
