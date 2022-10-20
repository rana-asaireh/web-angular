import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { ForgetPasswordComponent } from './forget-password/forget-password.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { SignupFormComponent } from './signup/signup-form/signup-form.component';
import { ResetSuccessComponent } from './components/reset-success/reset-success.component';

const routes: Routes = [
	{ path: '', component: LoginComponent },
	{ path: 'sso', component: LoginComponent },
	{ path: 'confirm/:confirmation-token', component: LoginComponent },
	{ path: 'forget-password/:type', component: ForgetPasswordComponent },
	{ path: 'reset-success/:type', component: ResetSuccessComponent },
	{ path: 'signup', component: SignupFormComponent },
	{ path: 'forget-password', component: ForgetPasswordComponent },
	{ path: 'reset-password/:id/:token', component: ResetPasswordComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AuthRoutingModule {}
