import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobAnalyticsComponent } from './components/job-analytics/job-analytics/job-analytics.component';
import { DashboardGuard } from './guards/dashboard.guard';
import { DashboardV2WrapperComponent } from './dashboard-v2-wrapper/dashboard-v2-wrapper.component';
import { AnalyticsDashboardGuard } from '../../admin/dashboard/guards/analytics-dashboard.guard';
import { RequisitionDashboardGuard } from '../../admin/dashboard/guards/requisition-dashboard.guard';
import { CandidateAnalyticsDashboardGuard } from '../../admin/dashboard/guards/candidate-analytics.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{
		path: '',
		component: DashboardV2WrapperComponent,
		children: [
			{ path: '', component: JobAnalyticsComponent },
			{
				path: 'job-analytics',
				loadChildren: () =>
					import('./components/job-analytics/job-analytics.module').then(m => m.JobAnalyticsModule),
				canActivate: [AnalyticsDashboardGuard],
			},
			{
				path: 'job-requisitions',
				loadChildren: () =>
					import('./components/job-requisitions/job-requisitions.module').then(m => m.JobRequisitionsModule),
				canActivate: [RequisitionDashboardGuard, NewVersionNavigationGuard],
			},
			{
				path: 'candidate-analytics',
				loadChildren: () =>
					import('./components/candidate-analytics/candidate-analytics.module').then(
						m => m.CandidateAnalyticsModule,
					),
				canActivate: [CandidateAnalyticsDashboardGuard, NewVersionNavigationGuard],
			},
		],
		canActivate: [DashboardGuard],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class DashboardRoutingModule {}
