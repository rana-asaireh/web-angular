import { ApplicationPageComponent } from './application-page/application-page.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { FoldersComponent } from './folders/folders.component';
import { StagesComponent } from './stages/stages.component';
import { SuggestedCandidatesComponent } from './suggested-candidates/suggested-candidates.component';

const routes: Routes = [
	{ path: 'suggested-candidates/:jobId', component: SuggestedCandidatesComponent },
	{ path: 'folders', component: FoldersComponent },
	{ path: 'application-details/:applicationId', component: ApplicationPageComponent },
	{ path: 'application/:jobId', component: StagesComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TalentAcquisitionRoutingModule {}
