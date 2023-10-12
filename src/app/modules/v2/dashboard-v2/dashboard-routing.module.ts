import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobAnalyticsComponent } from './components/job-analytics/job-analytics/job-analytics.component';
import { DashboardGuard } from '../../admin/dashboard/guards/dashboard.guard';
import { VacancyAnalysisComponent } from './components/job-analytics/job-analytics/vacancy-analysis/vacancy-analysis.component';
import { RecruitmentConversionsComponent } from './components/job-analytics/job-analytics/recruitment-conversions/recruitment-conversions.component';

const routes: Routes = [
	{ path: '', component: JobAnalyticsComponent, canActivate: [DashboardGuard] },
	{ path: 'vacancyDetails', component: VacancyAnalysisComponent },
	{ path: 'recruiterConversions', component: RecruitmentConversionsComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class DashboardRoutingModule {}
