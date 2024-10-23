import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobDetailsComponent } from '../job-seeker/jobs/job-details/job-details.component';
import { FillSurveyComponent } from './fill-survey/fill-survey.component';
import { QuickSharedApproveComponent } from './quick-shared-approve/quick-shared-approve.component';
import { PublicCandidateProfileViewGuard } from './guards/public-candidate-profile-view.guard';
import { ProfileV2Component } from '@v2/profile-v2/components/profile-v2/profile-v2.component';
import { CareerFairEventRegistrationComponent } from './career-fair-event-registration/career-fair-event-registration.component';
import { PublicAllJobsComponent } from './public-all-jobs/public-all-jobs.component';
const routes: Routes = [
	{ path: '', component: PublicAllJobsComponent },
	{ path: 'details/:id', component: JobDetailsComponent },
	{ path: 'survey/:id', component: FillSurveyComponent },
	{ path: 'shared-action', component: QuickSharedApproveComponent },
	{ path: 'shared-profile-action', component: QuickSharedApproveComponent },
	{ path: 'jobseeker/:id', canActivate: [PublicCandidateProfileViewGuard], component: ProfileV2Component },
	{ path: 'career-fair-event-registration/:id', component: CareerFairEventRegistrationComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class PublicPagesRoutingModule {}
