import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { PublicJobsListComponent } from './public-jobs-list/public-jobs-list.component';
import { JobDetailsComponent } from '../job-seeker/jobs/job-details/job-details.component';

const routes: Routes = [
	{ path: '', component: PublicJobsListComponent },
	{ path: 'details/:id', component: JobDetailsComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class PublicPagesRoutingModule {}
