import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CompleteRegistrationFormComponent } from './complete-registration-form/complete-registration-form.component';
import { IsRegistrationCompletedGuard } from './guards/is-registration-completed.guard';
import { ProfileComponent } from './profile/profile.component';

const routes: Routes = [
	{ path: '', component: CompleteRegistrationFormComponent, canActivate: [IsRegistrationCompletedGuard] },
	{ path: 'profile', component: ProfileComponent, canActivate: [!IsRegistrationCompletedGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobSeekerRoutingModule {}
