import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobDetailsComponent } from '../job-seeker/jobs/job-details/job-details.component';
import { FillSurveyComponent } from './fill-survey/fill-survey.component';
import { QuickSharedApproveComponent } from './quick-shared-approve/quick-shared-approve.component';
import { AllJobsV2Component } from '@v2/jobs-v2/all-jobs-v2/all-jobs-v2.component';
import { CandidateProfileComponent } from '../admin/talent-acquisition/candidate-search/candidate-profile/candidate-profile.component';
import { PublicCandidateProfileViewGuard } from './guards/public-candidate-profile-view.guard';
import { CareerFairEventRegistrationComponent } from './career-fair-event-registration/career-fair-event-registration.component';
const routes: Routes = [
	{ path: '', component: AllJobsV2Component },
	{ path: 'details/:id', component: JobDetailsComponent },
	{ path: 'survey/:id', component: FillSurveyComponent },
	{ path: 'shared-profile-action', component: QuickSharedApproveComponent },
	{ path: 'jobseeker/:id', canActivate: [PublicCandidateProfileViewGuard], component: CandidateProfileComponent },
	{ path: 'career-fair-event-registration/:id', component: CareerFairEventRegistrationComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class PublicPagesRoutingModule {}
