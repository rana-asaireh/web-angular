import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { ForgetPasswordComponent } from './forget-password/forget-password.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { JobseekerSignupComponent } from './jobseeker-signup/jobseeker-signup.component';
import { EmployerSignupComponent } from './employer-signup/employer-signup.component';
import { SignupTypeComponent } from './signup-type/signup-type.component';
import { IsMultiEmployerSystemGuard } from 'src/app/app-guards/is-multi-employer-system-guard/is-multi-employer-system-guard.guard';
import { AdminLoginComponent } from './login/admin-login/admin-login.component';
import { AdminLoginGuard } from './guards/admin-login-guard.guard';

const routes: Routes = [
	{ path: '', component: LoginComponent },
	{ path: 'sso', component: LoginComponent },
	{ path: 'uae-pass', component: LoginComponent },
	{ path: 'admin', component: AdminLoginComponent, canActivate: [AdminLoginGuard] },
	{ path: 'admin/sso', component: AdminLoginComponent, canActivate: [AdminLoginGuard] },
	{ path: 'saml', component: LoginComponent },
	{ path: 'confirm/:confirmation-token', component: LoginComponent },
	{ path: 'signup', component: SignupTypeComponent, canActivate: [IsMultiEmployerSystemGuard] },
	{ path: 'employer/signup', component: EmployerSignupComponent, canActivate: [IsMultiEmployerSystemGuard] },
	{ path: 'jobseeker/signup', component: JobseekerSignupComponent },
	{ path: 'forget-password', component: ForgetPasswordComponent },
	{ path: 'reset-password/:id/:token', component: ResetPasswordComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AuthRoutingModule {}
