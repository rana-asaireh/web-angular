import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AgencyComponent } from './agency.component';
import { AgenciesListComponent } from './agencies-list/agencies-list.component';
import { ListGuard } from './guards/list.guard';
import { SharedJobUploadedCvsListComponent } from './shared-jobs-list/shared-job-uploaded-cvs-list/shared-job-uploaded-cvs-list.component';

const routes: Routes = [
	{ path: 'list', component: AgenciesListComponent, canActivate: [ListGuard] },
	{ path: 'uploaded-job-applications/:jobId', component: SharedJobUploadedCvsListComponent },
	{ path: '', component: AgencyComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AgencyRoutingModule {}
