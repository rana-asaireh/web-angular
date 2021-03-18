import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { FoldersComponent } from './folders/folders.component';
import { StagesComponent } from './stages/stages.component';
import { CandidateSearchPageComponent } from './candidate-search-page/candidate-search-page.component';

const routes: Routes = [
	{ path: 'candidate-search/:jobId', component: CandidateSearchPageComponent },
	{ path: 'applications/:jobId', component: StagesComponent },
	{ path: 'folders', component: FoldersComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TalentAcquisitionRoutingModule {}
