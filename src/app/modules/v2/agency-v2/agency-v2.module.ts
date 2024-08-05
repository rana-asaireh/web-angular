import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { AgenciesListV2Component } from './components/agencies-list-v2/agencies-list-v2.component';
import { AgencyModule } from '../../agency/agency.module';
import { SharedJobsListV2Component } from './components/shared-jobs-list-v2/shared-jobs-list-v2.component';
import { AgencyApplicationsListV2Component } from './components/agency-applications-list-v2/agency-applications-list-v2.component';
import { AgencyWrapperComponent } from './components/agency-wrapper/agency-wrapper.component';
import { RouterModule } from '@angular/router';
import { SharedJobUploadedCvsListV2Component } from './components/shared-job-uploaded-cvs-list-v2/shared-job-uploaded-cvs-list-v2.component';
import { AgencyApplicationsListItemsComponent } from './components/agency-applications-list-items/agency-applications-list-items.component';
import { AgencyProfileComponent } from './components/agency-profile/agency-profile.component';

@NgModule({
	declarations: [
		AgenciesListV2Component,
		SharedJobsListV2Component,
		AgencyApplicationsListV2Component,
		AgencyWrapperComponent,
		SharedJobUploadedCvsListV2Component,
		AgencyApplicationsListItemsComponent,
		AgencyProfileComponent,
	],
	imports: [CommonModule, SearchV2Module, AgencyModule, SharedModule, NgbModule, RouterModule],
})
export class AgencyV2Module {}
