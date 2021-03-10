import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SettingsRoutingModule } from './settings-routing.module';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { SettingsComponent } from './settings.component';
import { ChangePasswordFormComponent } from './change-password/change-password-form/change-password-form.component';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
	declarations: [ChangePasswordComponent, SettingsComponent, ChangePasswordFormComponent],
	imports: [CommonModule, SettingsRoutingModule, SharedModule, ReactiveFormsModule],
})
export class SettingsModule {}
