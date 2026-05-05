import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SettingsFormComponent } from './settings-form/settings-form.component';
import { DynamicPagesSettingsComponent } from './landing-settings/dynamic-pages-settings.component';
import { SmsSettingsComponent } from './sms-settings/sms-settings.component';
import { LoginProvidersComponent } from './login-providers/login-providers.component';
import { LoginSettingsComponent } from './login-settings/login-settings.component';
import { SystemLanguagesComponent } from './system-languages/system-languages.component';
import { JobCustomizationComponent } from './job-customization/job-customization.component';
import { JobCustomizationWrapperComponent } from './job-customization/job-customization-wrapper/job-customization-wrapper.component';
import { FilterCustomizationWrapperComponent } from './filter-customization/filter-customization-wrapper/filter-customization-wrapper.component';
import { FilterCustomizationComponent } from './filter-customization/filter-customization.component';
import { CvCustomizationComponent } from './cv-customization/cv-customization.component';
import { TechnicalSupportSettingsComponent } from './technical-support-settings/technical-support-settings.component';
import { CurrencyExchangeRateComponent } from './settings-form/currency-exchange-rate/currency-exchange-rate.component';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{ path: 'website-settings', component: SettingsFormComponent },
	{ path: 'landing', component: DynamicPagesSettingsComponent },
	{ path: 'sms-settings', component: SmsSettingsComponent },
	{
		path: 'technical-support',
		component: TechnicalSupportSettingsComponent,
		canActivate: [NewVersionNavigationGuard],
	},
	{ path: 'currency-rates', component: CurrencyExchangeRateComponent, canActivate: [NewVersionNavigationGuard] },
	{ path: 'login-providers', component: LoginProvidersComponent },
	{ path: 'login-settings', component: LoginSettingsComponent },
	{
		path: 'form-builder',
		loadChildren: () => import('./form-builder/form-builder.module').then(m => m.FormBuilderModule),
	},
	{ path: 'languages', component: SystemLanguagesComponent, canActivate: [NewVersionNavigationGuard] },
	{
		path: 'cv-customization',
		component: CvCustomizationComponent,
	},
	{
		path: 'job-customization',
		component: JobCustomizationWrapperComponent,
		children: [{ path: ':id', component: JobCustomizationComponent }],
	},
	{
		path: 'filter-customization',
		component: FilterCustomizationWrapperComponent,
		children: [{ path: ':id', component: FilterCustomizationComponent }],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TechnicalSettingsRoutingModule {}
