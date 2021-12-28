import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SettingsFormComponent } from './settings-form/settings-form.component';
import { LandingSettingsComponent } from './landing-settings/landing-settings.component';
import { SmsSettingsComponent } from './sms-settings/sms-settings.component';

const routes: Routes = [
	{ path: '', component: SettingsFormComponent },
	{ path: 'landing', component: LandingSettingsComponent },
	{ path: 'sms-settings', component: SmsSettingsComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TechnicalSettingsRoutingModule {}
