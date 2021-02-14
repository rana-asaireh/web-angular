import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CompleteRegistrationFormComponent } from './complete-registration-form/complete-registration-form.component';
import { ProfileComponent } from './profile/profile.component';

const routes: Routes = [
	{ path: '', component: CompleteRegistrationFormComponent },
	{ path: 'profile', component: ProfileComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobSeekerRoutingModule {}
