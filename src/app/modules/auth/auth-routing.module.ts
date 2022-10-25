import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { ForgetPasswordComponent } from './forget-password/forget-password.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { SignupFormComponent } from './signup/signup-form/signup-form.component';
import { MultiFactorAuthComponent } from './components/multi-factor-auth/multi-factor-auth.component';
import { CompleteRegistrationFormComponent } from '../job-seeker/complete-registration-form/complete-registration-form.component';
import { IsRegistrationCompletedGuard } from '../job-seeker/guards/is-registration-completed.guard';
import { RegistrationFormsListContainerComponent } from '../job-seeker/registration-form/components/registration-forms-list-container/registration-forms-list-container.component';
import { RegistrationFormComponent } from '../job-seeker/registration-form/registration-form.component';

const routes: Routes = [
	{ path: '', component: LoginComponent },
	{ path: 'sso', component: LoginComponent },
	{ path: 'confirm/:confirmation-token', component: LoginComponent },
	{ path: 'forget-password/:type', component: ForgetPasswordComponent },
	{ path: 'signup', component: SignupFormComponent },
	{ path: 'reset-password/:id/:token', component: ResetPasswordComponent },
	{ path: 'reset-mfa/:id/:token', component: MultiFactorAuthComponent },
	{
		path: 'complete-registration',
		component: CompleteRegistrationFormComponent,
		canActivate: [IsRegistrationCompletedGuard],
	},
	{ path: 'registration-forms-list', component: RegistrationFormsListContainerComponent },
	{ path: 'job-seeker', component: RegistrationFormComponent, canActivate: [IsRegistrationCompletedGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AuthRoutingModule {}
