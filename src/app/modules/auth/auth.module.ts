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
import { PublicJobDetailsComponent } from './public-pages/public-job-details/public-job-details.component';
import { PublicJobListItemComponent } from './public-pages/public-jobs-list/public-job-list-item/public-job-list-item.component';
import { PublicJobsListComponent } from './public-pages/public-jobs-list/public-jobs-list.component';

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
		PublicJobListItemComponent,
		PublicJobDetailsComponent,
		PublicJobsListComponent,
	],
	imports: [CommonModule, AuthRoutingModule, SharedModule, ReactiveFormsModule, JobsModule],
	providers: [AuthService],
})
export class AuthModule {}
