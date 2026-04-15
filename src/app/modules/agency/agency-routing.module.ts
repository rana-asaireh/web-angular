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
import { AuthenticatedGuard } from 'src/app/guards/authenticated.guard';
import { AgencyApplicationsListItemsComponent } from '@v2/agency-v2/components/agency-applications-list-items/agency-applications-list-items.component';
import { AgencyCandidatesComponent } from './agency-candidates/agency-candidates.component';
import { AgencyCandidateGuard } from './guards/agencyCandidate.guard';
import { SHARED_APPLICANTS_STATUS } from '@shared/constants/stages';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';
import { OLD_PATHS } from '@new-version-app/constants/routes.constants';

const sharedApplicationsRoutes = [
	{
		path: 'pending',
		data: { checkListStatus: SHARED_APPLICANTS_STATUS.PENDING },
		component: AgencyApplicationsListItemsComponent,
	},
	{
		path: 'completed',
		data: { checkListStatus: SHARED_APPLICANTS_STATUS.COMPLETED },
		component: AgencyApplicationsListItemsComponent,
	},
];

const routes: Routes = [
	{ path: 'list', component: AgenciesListV2Component, canActivate: [ListGuard, NewVersionNavigationGuard] },
	{
		path: 'details/:id',
		component: AgencyWrapperComponent,
		canActivate: [IsAdminGuard, NewVersionNavigationGuard],
		children: [
			{ path: '', component: SharedJobsListV2Component },
			{
				path: 'shared-jobs',
				component: SharedJobsListV2Component,
				canActivate: [NewVersionNavigationGuard],
				data: { fullPath: OLD_PATHS.AGENCY_ADMIN_SHARED_JOBS },
			},
			{
				path: 'shared-applications/applications',
				component: AgencyApplicationsListV2Component,
				children: sharedApplicationsRoutes,
				canActivate: [NewVersionNavigationGuard],
				data: {
					fullPath: OLD_PATHS.AGENCY_ADMIN_SHEARED_PENDING_APPLICATIONS,
				},
			},
			{
				path: 'employees',
				component: AgencyEmployeesComponent,
				// canActivate: [NewVersionNavigationGuard],
				// data: {
				// 	fullPath: OLD_PATHS.AGENCY_EMPLOYEE,
				// },
			},
			{ path: 'shared-documents', component: AgencySharedDocumentsComponent },
			{
				path: 'shared-documents',
				component: AgencySharedDocumentsComponent,
				canActivate: [NewVersionNavigationGuard],
				data: {
					fullPath: OLD_PATHS.SHARED_ADMIN_DOCUMENTS,
				},
			},
		],
	},
	{
		path: 'agency-details/:id',
		component: AgencyWrapperComponent,
		canActivate: [AuthenticatedGuard, IsAgencyGuard],
		children: [
			{ path: '', component: SharedJobsListV2Component },
			{
				path: 'shared-jobs',
				component: SharedJobsListV2Component,
				canActivate: [NewVersionNavigationGuard],
				data: { fullPath: OLD_PATHS.AGENCY_SHARED_JOBS },
			},
			{
				path: 'shared-applications/applications',
				component: AgencyApplicationsListV2Component,
				children: sharedApplicationsRoutes,
				canActivate: [NewVersionNavigationGuard],
				data: {
					fullPath: OLD_PATHS.AGENCY_SHEARED_PENDING_APPLICATIONS,
				},
			},
			{
				path: 'employees',
				component: AgencyEmployeesComponent,
				canActivate: [NewVersionNavigationGuard],
				data: {
					fullPath: OLD_PATHS.AGENCY_EMPLOYEE,
				},
			},
			{
				path: 'shared-documents',
				component: AgencySharedDocumentsComponent,
				canActivate: [NewVersionNavigationGuard],
				data: {
					fullPath: OLD_PATHS.SHARED_DOCUMENTS,
				},
			},
		],
	},
	{
		path: 'uploaded-job-applications',
		component: AgencyApplicationsListV2Component,
		canActivate: [IsAgencyGuard],
		children: [
			{ path: 'applications', component: AgencyApplicationsListItemsComponent },
			{ path: 'agency-candidates', component: AgencyCandidatesComponent, canActivate: [AgencyCandidateGuard] },
		],
	},
	{ path: 'upload-cv', component: UploadCvSubmitComponent, canActivate: [IsAgencyGuard] },
	{ path: 'job-details/:id', component: JobDetailsComponent, canActivate: [IsAgencyGuard] },
	{
		path: 'application-details/:applicationId',
		component: ApplicationPageComponent,
		canActivate: [IsAgencyGuard],
	},
	{ path: '', component: AgencyWrapperComponent, canActivate: [IsAgencyGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AgencyRoutingModule {}
