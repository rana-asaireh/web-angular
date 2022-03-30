import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobPostsListComponent } from './job-posts-list/job-posts-list.component';
import { JobPostDetailsPageComponent } from './job-posts-list/job-post-details-page/job-post-details-page.component';
import { JobSubmitComponent } from './job-posts-list/job-submit/job-submit/job-submit.component';
import { JobDetailsComponent } from '../../job-seeker/jobs/job-details/job-details.component';
import { JobTabsGuard } from './job-posts-list/guards/job-tabs.guard';
import { JobCreateGuard } from './job-posts-list/job-submit/guards/job-create.guard';
import { JobUpdateGuard } from './job-posts-list/job-submit/guards/job-update.guard';

const routes: Routes = [
	{ path: '', component: JobPostsListComponent, canActivate: [JobTabsGuard] },
	{ path: 'add-vacancy', component: JobSubmitComponent, canActivate: [JobCreateGuard] },
	{ path: 'edit-vacancy/:id', component: JobSubmitComponent, canActivate: [JobUpdateGuard] },
	{ path: 'details', component: JobPostDetailsPageComponent },
	{ path: 'job-details/:id', component: JobDetailsComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class ManPowerPlanRoutingModule {}
