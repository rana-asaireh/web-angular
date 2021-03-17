import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { StagesComponent } from './stages/stages.component';
import { CandidateSearchPageComponent } from './candidate-search-page/candidate-search-page.component';

const routes: Routes = [
	{ path: 'candidate-search', component: CandidateSearchPageComponent },
	{ path: ':jobId', component: StagesComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TalentAcquisitionRoutingModule {}
