import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CompleteRegistrationFormComponent } from './complete-registration-form/complete-registration-form.component';
import { IsRegistrationCompletedGuard } from './guards/is-registration-completed.guard';
import { JobsComponent } from './jobs/jobs.component';
import { ProfileComponent } from './profile/profile.component';
import { SettingsComponent } from './settings/settings.component';

const routes: Routes = [
	{ path: '', component: CompleteRegistrationFormComponent, canActivate: [IsRegistrationCompletedGuard] },
	{
		path: 'jobs',
		component: JobsComponent,
		children: [{ path: '', loadChildren: () => import('./jobs/jobs.module').then(m => m.JobsModule) }],
	},
	{ path: 'profile', component: ProfileComponent },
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
