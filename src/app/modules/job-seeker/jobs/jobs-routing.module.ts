import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AllJobsComponent } from './all-jobs/all-jobs.component';
import { JobDetailsComponent } from './job-details/job-details.component';
import { InterviewsComponent } from './interviews/interviews.component';
import { MyJobsComponent } from './my-jobs/my-jobs.component';
import { SuggestedJobsComponent } from './suggested-jobs/suggested-jobs.component';

const routes: Routes = [
	{ path: '', component: AllJobsComponent },
	{ path: 'my-jobs', component: MyJobsComponent },
	{ path: 'details/:id', component: JobDetailsComponent },
	{ path: 'interviews', component: InterviewsComponent },
	{ path: 'suggested-jobs', component: SuggestedJobsComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobsRoutingModule {}
