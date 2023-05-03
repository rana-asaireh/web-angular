import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { MultiEmployerRoutingListComponent } from './multi-employer-routing-list/multi-employer-routing-list.component';
import { MultiEmployerJobsComponent } from './multi-employer-jobs/multi-employer-jobs.component';
import { MultiEmployerCompanyComponent } from './multi-employer-company/multi-employer-company.component';
import { MultiEmployerJobsItemDetailsComponent } from './multi-employer-jobs/multi-employer-jobs-item-details/multi-employer-jobs-item-details.component';

const routes: Routes = [
	{
		path: '',
		component: MultiEmployerRoutingListComponent,
		children: [
			{ path: '', component: MultiEmployerCompanyComponent },
			{ path: 'jobs', component: MultiEmployerJobsComponent },
			{ path: 'company', component: MultiEmployerCompanyComponent },
		],
	},
	{ path: 'jobs/details/:id', component: MultiEmployerJobsItemDetailsComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class MultiEmployerRoutingModule {}
