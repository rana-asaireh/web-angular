import { ApplicationPageComponent } from './application-page/application-page.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { FoldersComponent } from './folders/folders.component';
import { StagesComponent } from './stages/stages.component';
import { ApplicantAnalysisComponent } from './applicant-analysis/applicant-analysis.component';
import { ScheduledInterviewsComponent } from './scheduled-interviews/scheduled-interviews.component';
import { ApplicantEvaluationFormComponent } from './applicant-evaluation-form/applicant-evaluation-form.component';

const routes: Routes = [
	{ path: 'folders', component: FoldersComponent },
	{ path: 'applicant-analysis/:jobId', component: ApplicantAnalysisComponent },
	{ path: 'scheduled-interviews', component: ScheduledInterviewsComponent },
	{ path: 'applicant-evaluation-form', component: ApplicantEvaluationFormComponent },
	{ path: 'application/:jobId', component: StagesComponent },
	{ path: 'application-details/:applicationId', component: ApplicationPageComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TalentAcquisitionRoutingModule {}
