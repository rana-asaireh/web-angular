import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AllJobsV2Component } from '@v2/jobs-v2/all-jobs-v2/all-jobs-v2.component';
import { MyJobsV2Component } from '@v2/jobs-v2/my-jobs-v2/my-jobs-v2.component';
import { JobDetailsComponent } from './job-details/job-details.component';
import { SuggestedJobsComponent } from './suggested-jobs/suggested-jobs.component';
import { IsSuggestionJobEnabledGuard } from '../guards/is-suggestion-job-enabled.guard';

const routes: Routes = [
	{ path: '', component: AllJobsV2Component },
	{ path: 'my-jobs', component: MyJobsV2Component },
	{ path: 'details/:id', component: JobDetailsComponent },
	{ path: 'suggested-jobs', component: SuggestedJobsComponent, canActivate: [IsSuggestionJobEnabledGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobsRoutingModule {}
