import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { TechnicalSettingsRoutingModule } from './technical-settings-routing.module';
import { SettingsFormComponent } from './settings-form/settings-form.component';
import { DynamicPagesSettingsComponent } from './landing-settings/dynamic-pages-settings.component';
import { NgbCollapseModule, NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { SmsSettingsComponent } from './sms-settings/sms-settings.component';
import { LoginProvidersComponent } from './login-providers/login-providers.component';
import { LoginMethodRestrictionsComponent } from './login-method-restrictions/login-method-restrictions.component';
import { LoginSettingsComponent } from './login-settings/login-settings.component';
import { SocialMediaSettingsComponent } from './settings-form/social-media-settings/social-media-settings.component';
import { MeetingInterviewDefaultValuesFormComponent } from './settings-form/meeting-interview-default-values-form/meeting-interview-default-values-form/meeting-interview-default-values-form.component';
import { ZoomSettingsComponent } from './settings-form/zoom-settings/zoom-settings.component';
import { MsTeamsSettingsComponent } from './settings-form/ms-teams-settings/ms-teams-settings.component';
import { MicrosoftSettingsComponent } from './settings-form/microsoft-settings/microsoft-settings.component';
import { SystemLanguagesComponent } from './system-languages/system-languages.component';
import { AddUpdateSettingsLanguageModalComponent } from './add-update-settings-language-modal/add-update-settings-language-modal.component';
import { InviewsSettingsComponent } from './settings-form/inviews-settings/inviews-settings.component';
import { JobCustomizationComponent } from './job-customization/job-customization.component';
import { JobCustomizationWrapperComponent } from './job-customization/job-customization-wrapper/job-customization-wrapper.component';
import { FilterCustomizationWrapperComponent } from './filter-customization/filter-customization-wrapper/filter-customization-wrapper.component';
import { FilterCustomizationComponent } from './filter-customization/filter-customization.component';
import { CvCustomizationComponent } from './cv-customization/cv-customization.component';
import { WebexSettingsComponent } from './settings-form/webex-settings/webex-settings.component';
import { TechnicalSupportSettingsComponent } from './technical-support-settings/technical-support-settings.component';
import { LinkedinSettingsComponent } from './settings-form/linkedin-settings/linkedin-settings.component';
import { GoogleSettingsComponent } from './settings-form/google-settings/google-settings.component';
import { CurrencyExchangeRateComponent } from './settings-form/currency-exchange-rate/currency-exchange-rate.component';
import { GroqAiCvParserComponent } from './settings-form/groq-ai-cv-parser/groq-ai-cv-parser.component';
import { PowerBiSettingsComponent } from './settings-form/power-bi-settings/power-bi-settings.component';

import { ShlSettingsComponent } from './settings-form/shl-settings/shl-settings.component';

@NgModule({
	declarations: [
		SettingsFormComponent,
		DynamicPagesSettingsComponent,
		SmsSettingsComponent,
		LoginProvidersComponent,
		LoginMethodRestrictionsComponent,
		LoginSettingsComponent,
		SocialMediaSettingsComponent,
		MeetingInterviewDefaultValuesFormComponent,
		ZoomSettingsComponent,
		MsTeamsSettingsComponent,
		MicrosoftSettingsComponent,
		SystemLanguagesComponent,
		AddUpdateSettingsLanguageModalComponent,
		InviewsSettingsComponent,
		JobCustomizationComponent,
		JobCustomizationWrapperComponent,
		FilterCustomizationWrapperComponent,
		FilterCustomizationComponent,
		CvCustomizationComponent,
		WebexSettingsComponent,
		TechnicalSupportSettingsComponent,
		LinkedinSettingsComponent,
		GoogleSettingsComponent,
		CurrencyExchangeRateComponent,
		GroqAiCvParserComponent,
		PowerBiSettingsComponent,
		ShlSettingsComponent,
	],
	imports: [
		CommonModule,
		TechnicalSettingsRoutingModule,
		SharedModule,
		ReactiveFormsModule,
		NgbCollapseModule,
		NgbNavModule,
	],
})
export class TechnicalSettingsModule {}
