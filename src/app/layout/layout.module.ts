import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminLayoutComponent } from './admin-layout/admin-layout.component';
import { PageNotFoundLayoutComponent } from './page-not-found-layout/page-not-found-layout.component';
import { UnauthenticatedLayoutComponent } from './unauthenticated-layout/unauthenticated-layout.component';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { JobSeekerLayoutComponent } from './job-seeker-layout/job-seeker-layout.component';
import { AgencyLayoutComponent } from './agency-layout/agency-layout.component';
// import { HeaderComponent } from '../shared/components/header/header.component';
// import { LeftNavComponent } from '../shared/components/left-nav/left-nav.component';

@NgModule({
	declarations: [
		AdminLayoutComponent,
		PageNotFoundLayoutComponent,
		UnauthenticatedLayoutComponent,
		JobSeekerLayoutComponent,
		AgencyLayoutComponent,
	],
	imports: [CommonModule, RouterModule, SharedModule],
})
export class LayoutModule {}
