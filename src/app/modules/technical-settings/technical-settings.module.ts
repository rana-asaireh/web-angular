import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { TechnicalSettingsRoutingModule } from './technical-settings-routing.module';
import { SettingsFormComponent } from './settings-form/settings-form.component';
import { LandingSettingsComponent } from './landing-settings/landing-settings.component';
import { NgbCollapseModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
	declarations: [SettingsFormComponent, LandingSettingsComponent],
	imports: [CommonModule, TechnicalSettingsRoutingModule, SharedModule, ReactiveFormsModule, NgbCollapseModule],
})
export class TechnicalSettingsModule {}
