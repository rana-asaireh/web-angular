import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AgencyComponent } from './agency.component';
import { UploadCvSubmitComponent } from './shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';

const routes: Routes = [
	{ path: '', component: AgencyComponent },
	{ path: 'upload_cv', component: UploadCvSubmitComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AgencyRoutingModule {}
