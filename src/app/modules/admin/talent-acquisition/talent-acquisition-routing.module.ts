import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { FoldersComponent } from './folders/folders.component';
import { StagesComponent } from './stages/stages.component';
import { SuggestedCandidatesComponent } from './suggested-candidates/suggested-candidates.component';

const routes: Routes = [
	{ path: 'suggested-candidates/:jobId', component: SuggestedCandidatesComponent },
	{ path: 'application/:jobId', component: StagesComponent },
	{ path: 'folders', component: FoldersComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TalentAcquisitionRoutingModule {}
