import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ListGuard } from './guards/list.guard';
import { IsAgencyGuard } from './guards/isAgency.guard';
import { IsAdminGuard } from '../admin/guards/isAdmin.guard';
import { ApplicationPageComponent } from '../admin/talent-acquisition/application-page/application-page.component';
import { UploadCvSubmitComponent } from './shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';
import { JobDetailsComponent } from '../job-seeker/jobs/job-details/job-details.component';
import { AgenciesListV2Component } from '@v2/agency-v2/components/agencies-list-v2/agencies-list-v2.component';
import { AgencyWrapperComponent } from '@v2/agency-v2/components/agency-wrapper/agency-wrapper.component';
import { SharedJobsListV2Component } from '@v2/agency-v2/components/shared-jobs-list-v2/shared-jobs-list-v2.component';
import { AgencyApplicationsListV2Component } from '@v2/agency-v2/components/agency-applications-list-v2/agency-applications-list-v2.component';
import { AgencyEmployeesComponent } from './agency-employees/agency-employees.component';
import { AgencySharedDocumentsComponent } from './agency-shared-documents/agency-shared-documents.component';
import { SharedJobUploadedCvsListV2Component } from '@v2/agency-v2/components/shared-job-uploaded-cvs-list-v2/shared-job-uploaded-cvs-list-v2.component';
import { AuthenticatedGuard } from 'src/app/guards/authenticated.guard';

const routes: Routes = [
	{ path: 'list', component: AgenciesListV2Component, canActivate: [ListGuard] },
	{ path: 'list/:page', component: AgenciesListV2Component, canActivate: [ListGuard] },
	{
		path: 'details/:id',
		component: AgencyWrapperComponent,
		canActivate: [IsAdminGuard],
		children: [
			{ path: '', component: SharedJobsListV2Component },
			{ path: 'shared-jobs', component: SharedJobsListV2Component },
			{ path: 'shared-jobs/:page', component: SharedJobsListV2Component },
			{ path: 'shared-applications', component: AgencyApplicationsListV2Component },
			{ path: 'shared-applications/:page', component: AgencyApplicationsListV2Component },
			{ path: 'employees', component: AgencyEmployeesComponent },
			{ path: 'employees/:page', component: AgencyEmployeesComponent },
			{ path: 'shared-documents', component: AgencySharedDocumentsComponent },
		],
	},
	{
		path: 'agency-details/:id',
		component: AgencyWrapperComponent,
		canActivate: [AuthenticatedGuard, IsAgencyGuard],
		children: [
			{ path: '', component: SharedJobsListV2Component },
			{ path: 'shared-jobs', component: SharedJobsListV2Component },
			{ path: 'shared-jobs/:page', component: SharedJobsListV2Component },
			{ path: 'shared-applications', component: AgencyApplicationsListV2Component },
			{ path: 'shared-applications/:page', component: AgencyApplicationsListV2Component },
			{ path: 'employees', component: AgencyEmployeesComponent },
			{ path: 'employees/:page', component: AgencyEmployeesComponent },
			{ path: 'shared-documents', component: AgencySharedDocumentsComponent },
		],
	},
	{
		path: 'uploaded-job-applications/:jobId',
		component: SharedJobUploadedCvsListV2Component,
		canActivate: [IsAgencyGuard],
	},
	{ path: 'upload-cv', component: UploadCvSubmitComponent, canActivate: [IsAgencyGuard] },
	{ path: 'job-details/:id', component: JobDetailsComponent, canActivate: [IsAgencyGuard] },
	{ path: 'application-details/:applicationId', component: ApplicationPageComponent, canActivate: [IsAgencyGuard] },
	{ path: '', component: AgencyWrapperComponent, canActivate: [IsAgencyGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AgencyRoutingModule {}
