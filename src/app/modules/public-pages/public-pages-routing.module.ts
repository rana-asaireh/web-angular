import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { JobDetailsComponent } from '../job-seeker/jobs/job-details/job-details.component';
import { FillSurveyComponent } from './fill-survey/fill-survey.component';
import { QuickSharedApproveComponent } from './quick-shared-approve/quick-shared-approve.component';
import { PublicCandidateProfileViewGuard } from './guards/public-candidate-profile-view.guard';
import { ProfileV2Component } from '@v2/profile-v2/components/profile-v2/profile-v2.component';
import { CareerFairEventRegistrationComponent } from './career-fair-event-registration/career-fair-event-registration.component';
import { PublicAllJobsComponent } from './public-all-jobs/public-all-jobs.component';
import { SwitchToDelegatedUserRolesComponent } from '@v2/delegation/components/switch-to-delegated-user-roles/switch-to-delegated-user-roles.component';
import { SwitchToDelegatedUserRolesGuard } from '@v2/delegation/guards/switch-to-delegated-user-roles.guard';
import { AuthenticatedGuard } from 'src/app/guards/authenticated.guard';
import { DelegationFeatureGuard } from '@v2/delegation/guards/delegation-feature.guard';
import { ReferenceCheckFeedbackFormComponent } from '@modules/public-pages/reference-check-feedback-form/reference-check-feedback-form.component';
import { ScreenVisibilityGuard } from '@shared/guards/screen-visibility.guard';
import { SCREEN_KEYS } from '@shared/constants/screen-visibility';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{
		path: '',
		component: PublicAllJobsComponent,
		canActivate: [ScreenVisibilityGuard, NewVersionNavigationGuard],
		data: { screenKey: SCREEN_KEYS.JOB_SCREEN },
	},
	{
		path: 'details/:id',
		component: JobDetailsComponent,
		canActivate: [ScreenVisibilityGuard],
		data: { screenKey: SCREEN_KEYS.JOB_SCREEN },
	},
	{ path: 'survey/:id', component: FillSurveyComponent },
	{ path: 'shared-action', component: QuickSharedApproveComponent },
	{ path: 'shared-profile-action', component: QuickSharedApproveComponent },
	{ path: 'jobseeker/:id', canActivate: [PublicCandidateProfileViewGuard], component: ProfileV2Component },
	{ path: 'career-fair-event-registration/:id', component: CareerFairEventRegistrationComponent },
	{
		path: 'switch-user',
		component: SwitchToDelegatedUserRolesComponent,
		canActivate: [AuthenticatedGuard, DelegationFeatureGuard, SwitchToDelegatedUserRolesGuard],
	},
	{
		path: 'reference-check',
		component: ReferenceCheckFeedbackFormComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class PublicPagesRoutingModule {}
