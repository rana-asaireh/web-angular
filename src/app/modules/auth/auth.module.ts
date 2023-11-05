import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginComponent } from './login/login.component';
import { AuthRoutingModule } from './auth-routing.module';
import { SharedModule } from '@shared/shared.module';
import { LoginFormComponent } from './login/login-form/login-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { AuthService } from './auth.service';
import { ForgetPasswordComponent } from './forget-password/forget-password.component';
import { ForgetPasswordFormComponent } from './forget-password/forget-password-form/forget-password-form.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { ResetPasswordFormComponent } from './reset-password/reset-password-form/reset-password-form.component';
import { JobseekerSignupComponent } from './jobseeker-signup/jobseeker-signup.component';
import { SignupFormComponent } from './jobseeker-signup/signup-form/signup-form.component';
import { JobsModule } from '../job-seeker/jobs/jobs.module';
import { OAuthModule } from 'angular-oauth2-oidc';
import { MultiFactorAuthenticationModalComponent } from '@shared/components/multi-factor-authentication-modal/multi-factor-authentication-modal.component';
import { UaePassModalComponent } from './login/uae-pass-modal/uae-pass-modal.component';
import { UaePassButtonComponent } from './login/uae-pass-button/uae-pass-button.component';

@NgModule({
	declarations: [
		LoginComponent,
		LoginFormComponent,
		ForgetPasswordComponent,
		ForgetPasswordFormComponent,
		ResetPasswordComponent,
		ResetPasswordFormComponent,
		JobseekerSignupComponent,
		SignupFormComponent,
		MultiFactorAuthenticationModalComponent,
		UaePassModalComponent,
  		UaePassButtonComponent,
	],
	imports: [CommonModule, AuthRoutingModule, SharedModule, ReactiveFormsModule, JobsModule, OAuthModule.forRoot()],
	providers: [AuthService],
})
export class AuthModule {}
