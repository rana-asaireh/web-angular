import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeComponent } from './theme/theme.component';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { InputColorComponent } from './theme/input-color/input-color.component';
import { ThemeFormComponent } from './theme/theme-form/theme-form.component';
import { SettingsComponent } from './settings.component';
import { RouterModule } from '@angular/router';
import { AdminSettingsRoutingModule } from './admin-settings-routing.module';
import { NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { WebsiteSocialMediaFormComponent } from './theme/website-social-media-form/website-social-media-form.component';

@NgModule({
	declarations: [
		ThemeComponent,
		InputColorComponent,
		ThemeFormComponent,
		SettingsComponent,
		WebsiteSocialMediaFormComponent,
	],
	imports: [CommonModule, SharedModule, ReactiveFormsModule, RouterModule, AdminSettingsRoutingModule, NgbNavModule],
})
export class SettingsModule {}
