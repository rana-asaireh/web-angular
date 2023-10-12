import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashBoardInfoCardComponent } from '../../shared-analytics/info-card/dashboard-info-card.component';
import { InfoWithIconComponent } from '../../shared-analytics/info-with-icon/info-with-icon.component';
import { GradientBarComponent } from '../../shared-analytics/gradient-bar/gradient-bar.component';
import { VersusBarComponent } from '../../shared-analytics/versus-bar/versus-bar.component';
import { SharedModule } from '@shared/shared.module';
import { JobAnalyticsComponent } from './job-analytics.component';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';
import { DropletInfoListComponent } from '../../shared-analytics/droplet-info-list/droplet-info-list.component';
import { RecruiterGradientBarComponent } from '../../shared-analytics/recruiter-gradient-bar/recruiter-gradient-bar.component';
import { VacancyAnalysisComponent } from './vacancy-analysis/vacancy-analysis.component';
import { RecruitmentConversionsComponent } from './recruitment-conversions/recruitment-conversions.component';
import { SearchV2Module } from '@v2/search/search-v2.module';

@NgModule({
	declarations: [
		JobAnalyticsComponent,
		DashBoardInfoCardComponent,
		InfoWithIconComponent,
		GradientBarComponent,
		VersusBarComponent,
		DropletInfoListComponent,
		RecruiterGradientBarComponent,
		VacancyAnalysisComponent,
		RecruitmentConversionsComponent,
	],
	imports: [CommonModule, SharedModule, AnalyticsModule, SearchV2Module],
})
export class JobAnalyticsModule {}
