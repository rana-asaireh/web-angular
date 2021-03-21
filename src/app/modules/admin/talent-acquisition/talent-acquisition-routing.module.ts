import { ApplicationPageComponent } from './application-page/application-page.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { FoldersComponent } from './folders/folders.component';
import { StagesComponent } from './stages/stages.component';

const routes: Routes = [
	{ path: 'folders', component: FoldersComponent },
	{ path: 'application-details/:applicationId', component: ApplicationPageComponent },
	{ path: 'application/:jobId', component: StagesComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TalentAcquisitionRoutingModule {}
