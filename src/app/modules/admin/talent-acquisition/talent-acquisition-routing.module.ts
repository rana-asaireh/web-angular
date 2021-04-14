import { ApplicationPageComponent } from './application-page/application-page.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { FoldersComponent } from './folders/folders.component';
import { StagesComponent } from './stages/stages.component';
import { ApplicantAnalysisComponent } from './applicant-analysis/applicant-analysis.component';
import { SuggestedCandidatesComponent } from './suggested-candidates/suggested-candidates.component';
import { AccessGuard } from './guards/access.guard';
import { FoldersListGuard } from './guards/folders-list.guard';

const routes: Routes = [
	{ path: 'suggested-candidates/:jobId', component: SuggestedCandidatesComponent },
	{ path: 'folders', component: FoldersComponent, canActivate: [FoldersListGuard] },
	{ path: 'applicant-analysis/:jobId', component: ApplicantAnalysisComponent },
	{ path: 'application/:jobId', canActivate: [AccessGuard], component: StagesComponent },
	{
		path: 'application-details/:applicationId',
		canActivate: [AccessGuard],
		component: ApplicationPageComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TalentAcquisitionRoutingModule {}
