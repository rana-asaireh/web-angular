import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { IsProfileCompletedGuard } from './guards/is-profile-completed.guard';
import { IsRegistrationCompletedGuard } from './guards/is-registration-completed.guard';
import { JobsComponent } from './jobs/jobs.component';
import { ProfileComponent } from './profile/profile.component';
import { SettingsComponent } from './settings/settings.component';
import { RegistrationFormsListContainerComponent } from './registration-form/components/registration-forms-list-container/registration-forms-list-container.component';
import { RegistrationFormComponent } from './registration-form/registration-form.component';
import { CompleteRegistrationFormComponent } from './complete-registration-form/complete-registration-form.component';

const routes: Routes = [
	{ path: '', component: RegistrationFormComponent, canActivate: [IsRegistrationCompletedGuard] },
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
		path: 'settings',
		component: SettingsComponent,
		children: [{ path: '', loadChildren: () => import('./settings/settings.module').then(m => m.SettingsModule) }],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobSeekerRoutingModule {}
