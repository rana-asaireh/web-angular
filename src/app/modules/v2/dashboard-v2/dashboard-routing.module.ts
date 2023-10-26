import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobAnalyticsComponent } from './components/job-analytics/job-analytics/job-analytics.component';
import { DashboardGuard } from '../../admin/dashboard/guards/dashboard.guard';
import { DashboardV2WrapperComponent } from './dashboard-v2-wrapper/dashboard-v2-wrapper.component';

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
			},
			{
				path: 'job-requisitions',
				loadChildren: () =>
					import('./components/job-requisitions/job-requisitions.module').then(m => m.JobRequisitionsModule),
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
