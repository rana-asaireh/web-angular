import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ListGuard } from './guards/list.guard';
import { IsAgencyGuard } from './guards/isAgency.guard';
import { IsAdminGuard } from '../admin/guards/isAdmin.guard';
import { ApplicationPageComponent } from '../admin/talent-acquisition/application-page/application-page.component';
import { UploadCvSubmitComponent } from './shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';
import { JobDetailsComponent } from '../job-seeker/jobs/job-details/job-details.component';
import { AgenciesListV2Component } from '@v2/agency-v2/components/agencies-list-v2/agencies-list-v2.component';
import { AgencyV2Component } from '@v2/agency-v2/components/agency-v2/agency-v2.component';
import { AgencySharedJobsListV2Component } from '@v2/agency-v2/components/agency-shared-jobs-list-v2/agency-shared-jobs-list-v2.component';
import { AgencySharedApplicationsListV2Component } from '@v2/agency-v2/components/agency-shared-applications-list-v2/agency-shared-applications-list-v2.component';
import { AgencyEmployeesComponent } from './agency-employees/agency-employees.component';
import { AgencySharedDocumentsComponent } from './agency-shared-documents/agency-shared-documents.component';
import { SharedJobLoadedCvsListV2Component } from '@v2/agency-v2/components/shared-job-loaded-cvs-list-v2/shared-job-loaded-cvs-list-v2.component';

const routes: Routes = [
	{ path: 'list', component: AgenciesListV2Component, canActivate: [ListGuard] },
	{
		path: 'details/:id',
		component: AgencyV2Component,
		canActivate: [IsAdminGuard],
		children: [
			{ path: '', component: AgencySharedJobsListV2Component },
			{ path: 'shared-jobs', component: AgencySharedJobsListV2Component },
			{ path: 'shared-applications', component: AgencySharedApplicationsListV2Component },
			{ path: 'employees', component: AgencyEmployeesComponent },
			{ path: 'shared-documents', component: AgencySharedDocumentsComponent },
		],
	},
	{
		path: 'uploaded-job-applications/:jobId',
		component: SharedJobLoadedCvsListV2Component,
		canActivate: [IsAgencyGuard],
	},
	{ path: 'upload-cv', component: UploadCvSubmitComponent, canActivate: [IsAgencyGuard] },
	{ path: 'job-details/:id', component: JobDetailsComponent, canActivate: [IsAgencyGuard] },
	{ path: 'application-details/:applicationId', component: ApplicationPageComponent, canActivate: [IsAgencyGuard] },
	{ path: '', component: AgencyV2Component, canActivate: [IsAgencyGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AgencyRoutingModule {}
