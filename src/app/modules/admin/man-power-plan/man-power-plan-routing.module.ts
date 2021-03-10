import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobPostsListComponent } from './job-posts-list/job-posts-list.component';
import { JobPostDetailsPageComponent } from './job-posts-list/job-post-details-page/job-post-details-page.component';

const routes: Routes = [
	{ path: '', component: JobPostsListComponent },
	{ path: 'details', component: JobPostDetailsPageComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class ManPowerPlanRoutingModule {}
