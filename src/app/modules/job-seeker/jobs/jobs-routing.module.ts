import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AllJobsV2Component } from '@v2/jobs-v2/all-jobs-v2/all-jobs-v2.component';
import { MyJobsV2Component } from '@v2/jobs-v2/my-jobs-v2/my-jobs-v2.component';
import { SuggestedJobsComponent } from './suggested-jobs/suggested-jobs.component';
import { IsSuggestionJobEnabledGuard } from '../guards/is-suggestion-job-enabled.guard';
import { MyJobsGuard } from '../guards/my-jobs.guard';
import { IsProfileCompletedGuard } from '../guards/is-profile-completed.guard';
import { ReferredCandidatesComponent } from './referred-candidates/referred-candidates.component';
import { ReferredCandidatesGuard } from '../guards/referred-candidates.guard';
import { CandidateJobsAccessGuard } from '@modules/job-seeker/guards/is-jobs-from-candidate-enabled.guard';

const routes: Routes = [
	{
		path: 'all-jobs',
		component: AllJobsV2Component,
		canActivate: [IsProfileCompletedGuard, CandidateJobsAccessGuard],
	},
	{ path: 'my-jobs', component: MyJobsV2Component, canActivate: [IsProfileCompletedGuard, MyJobsGuard] },
	{
		path: 'suggested-jobs',
		component: SuggestedJobsComponent,
		canActivate: [IsProfileCompletedGuard, IsSuggestionJobEnabledGuard],
	},
	{
		path: 'referred-candidates',
		component: ReferredCandidatesComponent,
		canActivate: [IsProfileCompletedGuard, ReferredCandidatesGuard],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobsRoutingModule {}
