import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { AgenciesListV2Component } from './components/agencies-list-v2/agencies-list-v2.component';
import { AgencyModule } from '../../agency/agency.module';
import { AgencySharedJobsListV2Component } from './components/agency-shared-jobs-list-v2/agency-shared-jobs-list-v2.component';
import { AgencySharedApplicationsListV2Component } from './components/agency-shared-applications-list-v2/agency-shared-applications-list-v2.component';
import { AgencyV2Component } from './components/agency-v2/agency-v2.component';
import { RouterModule } from '@angular/router';
import { SharedJobLoadedCvsListV2Component } from './components/shared-job-loaded-cvs-list-v2/shared-job-loaded-cvs-list-v2.component';

@NgModule({
	declarations: [
		AgenciesListV2Component,
		AgencySharedJobsListV2Component,
		AgencySharedApplicationsListV2Component,
		AgencyV2Component,
		SharedJobLoadedCvsListV2Component,
	],
	imports: [CommonModule, SearchV2Module, AgencyModule, SharedModule, NgbModule, RouterModule],
})
export class AgencyV2Module {}
