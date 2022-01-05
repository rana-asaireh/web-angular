import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CompleteRegistrationFormComponent } from './complete-registration-form/complete-registration-form.component';
import { IsProfileCompletedGuard } from './guards/is-profile-completed.guard';
import { IsRegistrationCompletedGuard } from './guards/is-registration-completed.guard';
import { JobsComponent } from './jobs/jobs.component';
import { ProfileComponent } from './profile/profile.component';
import { RegistrationFormsListContainerComponent } from './registration-form/components/registration-forms-list-container/registration-forms-list-container.component';

const routes: Routes = [
	{ path: '', component: CompleteRegistrationFormComponent, canActivate: [IsRegistrationCompletedGuard] },
	{ path: 'registration-forms-list', component: RegistrationFormsListContainerComponent },
	{
		path: 'jobs',
		component: JobsComponent,
		children: [{ path: '', loadChildren: () => import('./jobs/jobs.module').then(m => m.JobsModule) }],
	},
	{ path: 'profile', component: ProfileComponent, canActivate: [IsProfileCompletedGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobSeekerRoutingModule {}
