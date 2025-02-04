import { NgModule } from '@angular/core';
import { CandidateAnalyticsWrapperComponent } from './candidate-analytics-wrapper/candidate-analytics-wrapper.component';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';
import { SharedModule } from '@shared/shared.module';
import { CommonModule } from '@angular/common';
import { CandidateAnalyticsRoutingModule } from './candidate-analytics.routing.module';
import { NgbCollapseModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { JobseekersCurrentSalaryAnalysisTableComponent } from './jobseekers-current-salary-analysis-table/jobseekers-current-salary-analysis-table.component';
import { RecentRegistrationsComponent } from './recent-registrations/recent-registrations.component';
import { JobSeekersExperienceYearsEducationBackgroundComponent } from './job-seekers-experience-years-education-background/job-seekers-experience-years-education-background.component';
import { ProfilesApplicantsStatsComponent } from './profiles-applicants-stats/profiles-applicants-stats.component';
import { ApplicantsFunnelComponent } from './applicants-funnel/applicants-funnel.component';
import { ApplicantsFunnelItemComponent } from './applicants-funnel/applicants-funnel-item/applicants-funnel-item.component';
import { JobseekerByAnalyticsComponent } from './jobseeker-by-analytics/jobseeker-by-analytics.component';
import { JobSeekersRegistrationSourcesComponent } from './job-seekers-registration-sources/job-seekers-registration-sources.component';
import { JobSeekersRegistrationSourcesByGenderComponent } from './job-seekers-registration-sources-by-gender/job-seekers-registration-sources-by-gender.component';
import { NgChartsModule } from 'ng2-charts';
import { BarChartComponent } from '../shared-analytics/bar-chart/bar-chart.component';
import { DonutChartComponent } from '../shared-analytics/donut-chart/donut-chart.component';
import { JobSeekersRegistrationAnalysisComponent } from './job-seekers-registration-analysis/job-seekers-registration-analysis.component';
import { JobSeekerRegistrationAnalysisBarWrapperComponent } from './job-seeker-registration-analysis-bar-wrapper/job-seeker-registration-analysis-bar-wrapper.component';
import { GradientGenderBarComponent } from './gradient-gender-bar/gradient-gender-bar.component';
import { RecentRegistrationsImageComponent } from './recent-registrations/recent-registrations-image/recent-registrations-image.component';

@NgModule({
	declarations: [
		CandidateAnalyticsWrapperComponent,
		JobseekersCurrentSalaryAnalysisTableComponent,
		RecentRegistrationsComponent,
		JobSeekersExperienceYearsEducationBackgroundComponent,
		ProfilesApplicantsStatsComponent,
		ApplicantsFunnelComponent,
		ApplicantsFunnelItemComponent,
		JobseekerByAnalyticsComponent,
		JobSeekersRegistrationSourcesComponent,
		JobSeekersRegistrationSourcesByGenderComponent,
		DonutChartComponent,
		BarChartComponent,
		JobSeekersRegistrationAnalysisComponent,
		JobSeekerRegistrationAnalysisBarWrapperComponent,
		GradientGenderBarComponent,
		RecentRegistrationsImageComponent,
	],
	imports: [
		CommonModule,
		CandidateAnalyticsRoutingModule,
		SharedModule,
		AnalyticsModule,
		NgbTooltipModule,
		NgbCollapseModule,
		NgChartsModule,
	],
})
export class CandidateAnalyticsModule {}
