import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { IsProfileCompletedGuard } from './guards/is-profile-completed.guard';
import { IsRegistrationCompletedGuard } from './guards/is-registration-completed.guard';
import { JobsComponent } from './jobs/jobs.component';
import { ProfileComponent } from './profile/profile.component';
import { RegistrationFormsListContainerComponent } from './registration-form/components/registration-forms-list-container/registration-forms-list-container.component';
import { RegistrationFormComponent } from './registration-form/registration-form.component';
import { CompleteRegistrationFormComponent } from './complete-registration-form/complete-registration-form.component';
import { UserConfirmationComponent } from './user-confirmation/user-confirmation.component';
import { PrivacyConfirmationGuard } from './guards/privacy-confirmation.gurad';

const routes: Routes = [
	{ path: '', component: RegistrationFormComponent, canActivate: [IsRegistrationCompletedGuard] },
	{ path: 'confirmation', component: UserConfirmationComponent, canActivate: [PrivacyConfirmationGuard] },
	{
		path: 'complete-registration',
		component: CompleteRegistrationFormComponent,
		canActivate: [IsRegistrationCompletedGuard],
	},
	{ path: 'registration-forms-list', component: RegistrationFormsListContainerComponent },
	{
		path: 'jobs',
		component: JobsComponent,
		children: [{ path: '', loadChildren: () => import('./jobs/jobs.module').then(m => m.JobsModule) }],
	},
	{ path: 'profile', component: ProfileComponent, canActivate: [IsProfileCompletedGuard] },
	{
		path: 'assessments',
		children: [
			{ path: '', loadChildren: () => import('./assessments/assessments.module').then(m => m.AssessmentsModule) },
		],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobSeekerRoutingModule {}
