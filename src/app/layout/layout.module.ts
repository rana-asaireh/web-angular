import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminLayoutComponent } from './admin-layout/admin-layout.component';
import { PageNotFoundLayoutComponent } from './page-not-found-layout/page-not-found-layout.component';
import { RouterModule } from '@angular/router';
import { JobSeekerLayoutComponent } from './job-seeker-layout/job-seeker-layout.component';
import { AgencyLayoutComponent } from './agency-layout/agency-layout.component';
import { PublicPagesLayoutComponent } from './public-pages-layout/public-pages-layout.component';
import { LandingPageLayoutComponent } from './landing-page-layout/landing-page-layout.component';
import { TechnicalSettingsLayoutComponent } from './technical-settings-layout/technical-settings-layout.component';
import { UserSettingsLayoutComponent } from './user-settings-layout/user-settings-layout.component';
import { AuthLayoutComponent } from './auth-layout/auth-layout.component';
import { SharedModule } from '@shared/shared.module';
import { AlertsModule } from '@modules/v2/alerts/alerts.module';
import { HeaderComponent } from '@shared/components/header/header.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
@NgModule({
	declarations: [
		HeaderComponent,
		AdminLayoutComponent,
		PageNotFoundLayoutComponent,
		JobSeekerLayoutComponent,
		AgencyLayoutComponent,
		PublicPagesLayoutComponent,
		LandingPageLayoutComponent,
		TechnicalSettingsLayoutComponent,
		UserSettingsLayoutComponent,
		AuthLayoutComponent,
	],
	imports: [CommonModule, RouterModule, SharedModule, AlertsModule, NgbModule],
})
export class LayoutModule {}
