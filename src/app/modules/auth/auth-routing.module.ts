import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { ForgetPasswordComponent } from './forget-password/forget-password.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { SignupFormComponent } from './signup/signup-form/signup-form.component';
import { ResetSuccessComponent } from './components/reset-success/reset-success.component';
import { MultiFactorAuthComponent } from './components/multi-factor-auth/multi-factor-auth.component';
import { RegistrationFormComponent } from '../job-seeker/registration-form/registration-form.component';
import { IsRegistrationCompletedGuard } from '../job-seeker/guards/is-registration-completed.guard';
import { RegistrationMultiFieldOptionComponent } from '../job-seeker/registration-form/components/registration-multi-field-option/registration-multi-field-option.component';

const routes: Routes = [
	{ path: '', component: LoginComponent },
	{ path: 'test', component: RegistrationMultiFieldOptionComponent },
	{ path: 'sso', component: LoginComponent },
	{ path: 'confirm/:confirmation-token', component: LoginComponent },
	{ path: 'forget-password/:type', component: ForgetPasswordComponent },
	{ path: 'reset-success/:type', component: ResetSuccessComponent },
	{ path: 'signup', component: SignupFormComponent },
	{ path: 'forget-password', component: ForgetPasswordComponent },
	{ path: 'reset-password/:id/:token', component: ResetPasswordComponent },
	{ path: 'reset-mfa', component: MultiFactorAuthComponent }, //TODO: match with backend path (reset-mfa/:id/:token)
	{ path: 'job-seeker', component: RegistrationFormComponent, canActivate: [IsRegistrationCompletedGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AuthRoutingModule {}
