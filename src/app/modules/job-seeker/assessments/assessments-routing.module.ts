import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { IsJobSeekerGuard } from '../guards/is-job-seeker.guard';
import { AssessmentSubmissionComponent } from './assessment-submission/assessment-submission.component';
import { IsProfileCompletedGuard } from '../guards/is-profile-completed.guard';

const routes: Routes = [
	{ path: ':id', component: AssessmentSubmissionComponent, canActivate: [IsJobSeekerGuard, IsProfileCompletedGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AssessmentsRoutingModule {}
