import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobAnalyticsComponent } from './components/job-analytics/job-analytics/job-analytics.component';
import { DashboardGuard } from '../../admin/dashboard/guards/dashboard.guard';
import { JobRequisitionsComponent } from './components/job-requisitions/job-requisitions.component';

const routes: Routes = [
	{ path: '', component: JobAnalyticsComponent, canActivate: [DashboardGuard] },
	{ path: 'job-requisitions', component: JobRequisitionsComponent, canActivate: [DashboardGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class DashboardRoutingModule {}
