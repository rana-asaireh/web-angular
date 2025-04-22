import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SettingsRoutingModule } from './user-settings-routing.module';
import { UserSettingsComponent } from './user-settings.component';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { ChangePasswordFormComponent } from './change-password/change-password-form/change-password-form.component';
import { ChangeProfilePictureComponent } from './change-profile-picture/change-profile-picture.component';
import { NgbModule, NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { ChangeMultiFactorFormComponent } from './change-password/change-multi-factor-authentication-form/change-multi-factor-form.component';
import { ChangeSecuritySettingsComponent } from './change-security-settings/change-security-settings.component';
import { LinkWithMicrosoftComponent } from './integration-settings/link-with-microsoft/link-with-microsoft.component';
import { IntegrationSettingsComponent } from './integration-settings/integration-settings.component';
import { UpdateEmployerProfileComponent } from './update-employer-profile/update-profile.component';
import { JobseekerPrivacySettingsComponent } from './jobseeker-privacy-settings/jobseeker-privacy-settings.component';
import { LoginActivityListComponent } from './login-activity/login-activity-list.component';
import { LoginActivityItemComponent } from './login-activity/login-activity-item/login-activity-item.component';

@NgModule({
	declarations: [
		UserSettingsComponent,
		ChangePasswordComponent,
		ChangePasswordFormComponent,
		ChangeProfilePictureComponent,
		ChangeMultiFactorFormComponent,
		ChangeSecuritySettingsComponent,
		LinkWithMicrosoftComponent,
		IntegrationSettingsComponent,
		UpdateEmployerProfileComponent,
		JobseekerPrivacySettingsComponent,
		LoginActivityListComponent,
		LoginActivityItemComponent,
	],
	imports: [CommonModule, SettingsRoutingModule, SharedModule, ReactiveFormsModule, NgbNavModule, NgbModule],
})
export class UserSettingsModule {}
