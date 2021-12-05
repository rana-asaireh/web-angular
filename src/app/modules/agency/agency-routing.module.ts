import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AgencyComponent } from './agency.component';
import { AgenciesListComponent } from './agencies-list/agencies-list.component';
import { ListGuard } from './guards/list.guard';
import { SharedJobUploadedCvsListComponent } from './shared-jobs-list/shared-job-uploaded-cvs-list/shared-job-uploaded-cvs-list.component';
import { IsAgencyGuard } from './guards/isAgency.guard';
import { IsAdminGuard } from '../admin/guards/isAdmin.guard';
import { ApplicationPageComponent } from '../admin/talent-acquisition/application-page/application-page.component';
import { UploadCvSubmitComponent } from './shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';
import { JobDetailsComponent } from '../job-seeker/jobs/job-details/job-details.component';

const routes: Routes = [
	{ path: 'list', component: AgenciesListComponent, canActivate: [ListGuard] },
	{ path: 'details/:id', component: AgencyComponent, canActivate: [IsAdminGuard] },
	{
		path: 'uploaded-job-applications/:jobId',
		component: SharedJobUploadedCvsListComponent,
		canActivate: [IsAgencyGuard],
	},
	{ path: 'upload-cv', component: UploadCvSubmitComponent, canActivate: [IsAgencyGuard] },
	{ path: 'job-details/:jobPostId', component: JobDetailsComponent, canActivate: [IsAgencyGuard] },
	{ path: 'application-details/:applicationId', component: ApplicationPageComponent, canActivate: [IsAgencyGuard] },
	{ path: '', component: AgencyComponent, canActivate: [IsAgencyGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AgencyRoutingModule {}
