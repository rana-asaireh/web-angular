import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { JobAnalyticsComponent } from './job-analytics/job-analytics.component';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';
import { SharedAnalyticsModule } from '../shared-analytics/shared-analytics-module.module';
import { JobAnalyticsRoutingModule } from './job-analytics-routing.module';
import { DropletInfoListComponent } from '../shared-analytics/droplet-info-list/droplet-info-list.component';
import { RecruiterGradientBarComponent } from '../shared-analytics/recruiter-gradient-bar/recruiter-gradient-bar.component';
import { VacancyAnalysisComponent } from './vacancy-analysis/vacancy-analysis.component';
import { RecruitmentConversionsComponent } from './recruitment-conversions/recruitment-conversions.component';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { AgePipe } from '@shared/pipes/age.pipe';
import { DashboardV2Service } from '@v2/dashboard-v2/dashboard-v2.service';
import { LatestActivitiesComponent } from './latest-activities/latest-activities.component';
import { TalentAcquisitionModule } from 'src/app/modules/admin/talent-acquisition/talent-acquisition.module';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
	declarations: [
		JobAnalyticsComponent,
		DropletInfoListComponent,
		RecruiterGradientBarComponent,
		VacancyAnalysisComponent,
		RecruitmentConversionsComponent,
		LatestActivitiesComponent,
	],
	imports: [
		CommonModule,
		JobAnalyticsRoutingModule,
		SharedModule,
		AnalyticsModule,
		SharedAnalyticsModule,
		SearchV2Module,
		TalentAcquisitionModule,
		NgbTooltipModule,
	],
	providers: [AgePipe, DashboardV2Service],
})
export class JobAnalyticsModule {}
