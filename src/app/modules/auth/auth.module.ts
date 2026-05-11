import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginComponent } from './login/login.component';
import { AuthRoutingModule } from './auth-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { AuthService } from './auth.service';
import { ForgetPasswordComponent } from './forget-password/forget-password.component';
import { ForgetPasswordFormComponent } from './forget-password/forget-password-form/forget-password-form.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { ResetPasswordFormComponent } from './reset-password/reset-password-form/reset-password-form.component';
import { SignupFormComponent } from './signup/signup-form/signup-form.component';
import { JobsModule } from '../job-seeker/jobs/jobs.module';
import { OAuthModule } from 'angular-oauth2-oidc';
import { MultiFactorAuthenticationModalComponent } from '@shared/components/multi-factor-authentication-modal/multi-factor-authentication-modal.component';
import { EmployerSignupComponent } from './employer-signup/employer-signup.component';
import { SignupTypeComponent } from './signup-type/signup-type.component';
import { FormBuilderModule } from '../technical-settings/form-builder/form-builder.module';
import { NgbNavModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { SuccessRegisteredComponent } from './employer-signup/success-registered/success-registered.component';
import { AuthInfoSectionComponent } from './components/auth-info-section/auth-info-section.component';
import { ResetSuccessComponent } from './components/reset-success/reset-success.component';
import { MultiFactorAuthComponent } from './components/multi-factor-auth/multi-factor-auth.component';
import { UaePassModalComponent } from './login/uae-pass-modal/uae-pass-modal.component';
import { UaePassButtonComponent } from './login/uae-pass-button/uae-pass-button.component';
import { AdminLoginComponent } from './login/admin-login/admin-login.component';
import { UserConsentConfirmationComponent } from './components/user-consent-confirmation/user-consent-confirmation.component';
import { TermsAcceptanceComponent } from './components/terms-acceptance/terms-acceptance.component';
import { SsoSignupTypeComponent } from './sso-signup-type/sso-signup-type.component';
import { NafathLoginModalComponent } from './login/nafath-login-modal/nafath-login-modal.component';
import { SsoLoginComponent } from './sso-login/sso-login.component';
import { SsoComponent } from './sso/sso.component';

@NgModule({
	declarations: [
		LoginComponent,
		ForgetPasswordComponent,
		ForgetPasswordFormComponent,
		ResetPasswordComponent,
		ResetPasswordFormComponent,
		SignupFormComponent,
		MultiFactorAuthenticationModalComponent,
		EmployerSignupComponent,
		SignupTypeComponent,
		SuccessRegisteredComponent,
		AuthInfoSectionComponent,
		ResetSuccessComponent,
		MultiFactorAuthComponent,
		UaePassModalComponent,
		UaePassButtonComponent,
		AdminLoginComponent,
		UserConsentConfirmationComponent,
		TermsAcceptanceComponent,
		SsoSignupTypeComponent,
		NafathLoginModalComponent,
		SsoLoginComponent,
		SsoComponent,
	],
	imports: [
		CommonModule,
		AuthRoutingModule,
		SharedModule,
		ReactiveFormsModule,
		JobsModule,
		FormBuilderModule,
		NgbTooltipModule,
		NgbNavModule,
		OAuthModule.forRoot(),
	],
	providers: [AuthService],
	exports: [AuthInfoSectionComponent, LoginComponent],
})
export class AuthModule {}
