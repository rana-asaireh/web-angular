import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SettingsRoutingModule } from './user-settings-routing.module';
import { UserSettingsComponent } from './user-settings.component';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { ChangePasswordFormComponent } from './change-password/change-password-form/change-password-form.component';

@NgModule({
	declarations: [UserSettingsComponent, ChangePasswordComponent, ChangePasswordFormComponent],
	imports: [CommonModule, SettingsRoutingModule, SharedModule, ReactiveFormsModule],
})
export class UserSettingsModule {}
