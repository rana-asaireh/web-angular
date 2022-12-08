import { ApplicationPageComponent } from './application-page/application-page.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { FoldersComponent } from './folders/folders.component';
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
import { CandidateSearchV2Component } from '@v2/search/components/candidate-search-v2/candidate-search-v2.component';
import { StagesV2Component } from '@v2/jobs-v2/stages-v2/stages-v2.component';
import { FoldersDetailsV2Component } from '@v2/search/components/folders-details-v2/folders-details-v2.component';

const routes: Routes = [
	{
		path: 'suggested-candidates/:jobId',
		component: SuggestedCandidatesComponent,
		canActivate: [SuggestedCandidatesGuard],
	},
	{
		path: 'suggested-candidates/:jobId/:page',
		component: SuggestedCandidatesComponent,
		canActivate: [SuggestedCandidatesGuard],
	},
	{ path: 'folders', component: FoldersComponent, canActivate: [FoldersListGuard] },
	{ path: 'folders/folder/:id', component: FoldersDetailsV2Component, canActivate: [FoldersListGuard] },
	{ path: 'applicant-analysis/:jobId', component: ApplicantAnalysisComponent, canActivate: [ApplicantAnalysisGuard] },
	{ path: 'application/:jobId', canActivate: [AccessGuard], component: StagesV2Component },
	{
		path: 'application-details/:applicationId',
		canActivate: [ApplicantDetailsGuard],
		component: ApplicationPageComponent,
	},
	{
		path: 'candidate-search',
		canActivate: [CandidateSearchGuard],
		component: CandidateSearchV2Component,
	},
	{
		path: 'candidate-search/:page',
		canActivate: [CandidateSearchGuard],
		component: CandidateSearchV2Component,
	},
	{
		path: 'candidate-search/profile/:id',
		canActivate: [CandidateProfileGuard],
		component: CandidateProfileComponent,
	},
	{ path: 'application/:jobId/:page', canActivate: [AccessGuard], component: StagesV2Component },
	{ path: 'folders/:page', component: FoldersComponent, canActivate: [FoldersListGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TalentAcquisitionRoutingModule {}
