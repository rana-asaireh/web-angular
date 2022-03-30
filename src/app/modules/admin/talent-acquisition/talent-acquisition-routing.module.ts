import { CandidateSearchComponent } from './candidate-search/candidate-search.component';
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
import { CandidateProfileComponent } from './candidate-search/candidate-profile/candidate-profile.component';
import { CandidateProfileGuard } from './guards/candidate-profile.guard';
import { SuggestedCandidatesGuard } from './guards/suggested-candidates.guard';
import { ApplicantAnalysisGuard } from './guards/applicant-analysis.guard';
import { ApplicantDetailsGuard } from './guards/applicant-details.guard';

const routes: Routes = [
	{
		path: 'suggested-candidates/:jobId',
		component: SuggestedCandidatesComponent,
		canActivate: [SuggestedCandidatesGuard],
	},
	{ path: 'folders', component: FoldersComponent, canActivate: [FoldersListGuard] },
	{ path: 'folders/:id', component: FoldersDetailsComponent, canActivate: [FoldersListGuard] },
	{ path: 'applicant-analysis/:jobId', component: ApplicantAnalysisComponent, canActivate: [ApplicantAnalysisGuard] },
	{ path: 'application/:jobId', canActivate: [AccessGuard], component: StagesComponent },
	{
		path: 'application-details/:applicationId',
		canActivate: [ApplicantDetailsGuard],
		component: ApplicationPageComponent,
	},
	{
		path: 'candidate-search',
		canActivate: [CandidateSearchGuard],
		component: CandidateSearchComponent,
	},
	{
		path: 'candidate-search/profile/:id',
		canActivate: [CandidateProfileGuard],
		component: CandidateProfileComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TalentAcquisitionRoutingModule {}
