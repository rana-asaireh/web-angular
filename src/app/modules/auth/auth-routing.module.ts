import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { ForgetPasswordComponent } from './forget-password/forget-password.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { JobseekerSignupComponent } from './jobseeker-signup/jobseeker-signup.component';

const routes: Routes = [
	{ path: '', component: LoginComponent },
	{ path: 'sso', component: LoginComponent },
	{ path: 'uae-pass', component: LoginComponent },
	{ path: 'saml', component: LoginComponent },
	{ path: 'confirm/:confirmation-token', component: LoginComponent },
	{ path: 'jobseeker/signup', component: JobseekerSignupComponent },
	{ path: 'forget-password', component: ForgetPasswordComponent },
	{ path: 'reset-password/:id/:token', component: ResetPasswordComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AuthRoutingModule {}
