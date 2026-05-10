import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { ForgetPasswordComponent } from './forget-password/forget-password.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { SignupFormComponent } from './signup/signup-form/signup-form.component';
import { MultiFactorAuthComponent } from './components/multi-factor-auth/multi-factor-auth.component';
import { IsRegistrationCompletedGuard } from '../job-seeker/guards/is-registration-completed.guard';
import { RegistrationFormsListContainerComponent } from '../job-seeker/registration-form/components/registration-forms-list-container/registration-forms-list-container.component';
import { RegistrationFormComponent } from '../job-seeker/registration-form/registration-form.component';

import { EmployerSignupComponent } from './employer-signup/employer-signup.component';
import { SignupTypeComponent } from './signup-type/signup-type.component';
import { IsMultiEmployerSystemGuard } from 'src/app/app-guards/is-multi-employer-system-guard/is-multi-employer-system-guard.guard';
import { AdminLoginComponent } from './login/admin-login/admin-login.component';
import { AdminLoginGuard } from './guards/admin-login-guard.guard';
import { UserConsentConfirmationComponent } from './components/user-consent-confirmation/user-consent-confirmation.component';
import { ConsentConfirmationGuard } from './guards/consent-confirmation.gurad';
import { CanDeactivateGuard } from '@shared/guards/can-deactivate-guard.guard';
import { SsoSignupTypeComponent } from './sso-signup-type/sso-signup-type.component';
import { SsoLoginComponent } from './sso-login/sso-login.component';
import { GuestGuard } from './guards/guest.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';
import { SsoComponent } from './sso/sso.component';
import { AuthLayoutComponent } from 'src/app/layout/auth-layout/auth-layout.component';

const routes: Routes = [
	{
		path: '',
		component: AuthLayoutComponent,
		children: [
			{ path: '', component: LoginComponent },
			{
				path: 'consent-confirmation',
				component: UserConsentConfirmationComponent,
				canActivate: [ConsentConfirmationGuard],
			},
			{ path: 'sso-login', component: SsoLoginComponent, canActivate: [GuestGuard] },
			{ path: 'uae-pass', component: LoginComponent },
			{ path: 'admin', component: AdminLoginComponent, canActivate: [AdminLoginGuard] },
			{ path: 'saml', component: LoginComponent },
			{ path: 'confirm/:confirmation-token', component: LoginComponent },
			{ path: 'signup', component: SignupTypeComponent, canActivate: [IsMultiEmployerSystemGuard] },
			{ path: 'employer/signup', component: EmployerSignupComponent, canActivate: [IsMultiEmployerSystemGuard] },
			{ path: 'jobseeker/signup', component: SignupFormComponent },
			{ path: ':type/signup', component: SsoSignupTypeComponent },
			{
				path: 'forget-password/:type',
				component: ForgetPasswordComponent,
				canActivate: [NewVersionNavigationGuard],
			},
			{
				path: 'reset-password/:id/:token',
				component: ResetPasswordComponent,
				canActivate: [NewVersionNavigationGuard],
			},
			{
				path: 'reset-mfa/:id/:token',
				component: MultiFactorAuthComponent,
				canActivate: [NewVersionNavigationGuard],
			},
			{ path: 'registration-forms-list', component: RegistrationFormsListContainerComponent },
			{
				path: 'job-seeker',
				component: RegistrationFormComponent,
				canActivate: [IsRegistrationCompletedGuard],
				canDeactivate: [CanDeactivateGuard],
			},
		],
	},
	{
		path: 'sso',
		component: SsoComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AuthRoutingModule {}
