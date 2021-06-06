import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AgencyComponent } from './agency.component';
import { UploadCvSubmitComponent } from './shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';
import { AgenciesListComponent } from './agencies-list/agencies-list.component';
import { ListGuard } from './guards/list.guard';
import { IsAdminGuard } from '../admin/guards/isAdmin.guard';

const routes: Routes = [
	{ path: 'list', component: AgenciesListComponent, canActivate: [ListGuard] },
	{ path: 'upload_cv', component: UploadCvSubmitComponent },
	{ path: 'details/:id', component: AgencyComponent, canActivate: [IsAdminGuard] },
	{ path: '', component: AgencyComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AgencyRoutingModule {}
