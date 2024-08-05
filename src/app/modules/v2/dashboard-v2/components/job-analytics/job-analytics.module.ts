import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { JobAnalyticsComponent } from './job-analytics/job-analytics.component';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';
import { JobAnalyticsRoutingModule } from './job-analytics-routing.module';
import { RecruiterGradientBarComponent } from '../shared-analytics/recruiter-gradient-bar/recruiter-gradient-bar.component';
import { VacancyAnalysisComponent } from './vacancy-analysis/vacancy-analysis.component';
import { RecruitmentConversionsComponent } from './recruitment-conversions/recruitment-conversions.component';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { AgePipe } from '@shared/pipes/age.pipe';
import { DashboardV2Service } from '@v2/dashboard-v2/dashboard-v2.service';
import { LatestActivitiesComponent } from './latest-activities/latest-activities.component';
import { TalentAcquisitionModule } from 'src/app/modules/admin/talent-acquisition/talent-acquisition.module';
import { NgbAccordionModule, NgbPopoverModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
	declarations: [
		JobAnalyticsComponent,
		RecruiterGradientBarComponent,
		VacancyAnalysisComponent,
		RecruitmentConversionsComponent,
		LatestActivitiesComponent,
	],
	imports: [
		NgbPopoverModule,
		CommonModule,
		JobAnalyticsRoutingModule,
		SharedModule,
		AnalyticsModule,
		SearchV2Module,
		TalentAcquisitionModule,
		NgbTooltipModule,
		NgbAccordionModule,
	],

	providers: [AgePipe, DashboardV2Service],
})
export class JobAnalyticsModule {}
