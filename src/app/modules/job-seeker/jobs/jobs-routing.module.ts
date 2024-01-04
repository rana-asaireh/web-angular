import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AllJobsV2Component } from '@v2/jobs-v2/all-jobs-v2/all-jobs-v2.component';
import { MyJobsV2Component } from '@v2/jobs-v2/my-jobs-v2/my-jobs-v2.component';
import { SuggestedJobsComponent } from './suggested-jobs/suggested-jobs.component';
import { IsProfileCompletedGuard } from '../guards/is-profile-completed.guard';

const routes: Routes = [
	{ path: 'all-jobs', component: AllJobsV2Component, canActivate: [IsProfileCompletedGuard] },
	{ path: 'my-jobs', component: MyJobsV2Component, canActivate: [IsProfileCompletedGuard] },
	{ path: 'suggested-jobs', component: SuggestedJobsComponent, canActivate: [IsProfileCompletedGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobsRoutingModule {}
