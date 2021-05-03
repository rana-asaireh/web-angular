import { FoldersDetailsComponent } from './folders/folders-details/folders-details.component';
import { ApplicationPageComponent } from './application-page/application-page.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { FoldersComponent } from './folders/folders.component';
import { StagesComponent } from './stages/stages.component';
import { ApplicantAnalysisComponent } from './applicant-analysis/applicant-analysis.component';
import { SuggestedCandidatesComponent } from './suggested-candidates/suggested-candidates.component';
import { AccessGuard } from './guards/access.guard';
import { FoldersListGuard } from './guards/folders-list.guard';
import { CandidateSearchGuard } from './candidate-search/guards/candidate-search.guard';

const routes: Routes = [
	{ path: 'suggested-candidates/:jobId', component: SuggestedCandidatesComponent },
	{ path: 'folders', component: FoldersComponent, canActivate: [FoldersListGuard] },
	{ path: 'folders/:id', component: FoldersDetailsComponent, canActivate: [FoldersListGuard] },
	{ path: 'applicant-analysis/:jobId', component: ApplicantAnalysisComponent },
	{ path: 'application/:jobId', canActivate: [AccessGuard], component: StagesComponent },
	{
		path: 'application-details/:applicationId',
		canActivate: [AccessGuard],
		component: ApplicationPageComponent,
	},
	{
		path: 'candidate-search',
		canActivate: [CandidateSearchGuard],
		loadChildren: () => import('./candidate-search/candidate-search.module').then(m => m.CandidateSearchModule),
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TalentAcquisitionRoutingModule {}
