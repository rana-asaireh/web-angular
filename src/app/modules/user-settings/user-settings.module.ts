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

@NgModule({
	declarations: [
		UserSettingsComponent,
		ChangePasswordComponent,
		ChangePasswordFormComponent,
		ChangeProfilePictureComponent,
		ChangeMultiFactorFormComponent,
		ChangeSecuritySettingsComponent,
	],
	imports: [CommonModule, SettingsRoutingModule, SharedModule, ReactiveFormsModule, NgbNavModule, NgbModule],
})
export class UserSettingsModule {}
