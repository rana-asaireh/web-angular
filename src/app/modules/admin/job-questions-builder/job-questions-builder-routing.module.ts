import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobQuestionsBuilderListComponent } from './job-questions-builder-list/job-questions-builder-list.component';
import { SubmitJobQuestionGroupComponent } from './submit-job-question-group/submit-job-question-group.component';

const routes: Routes = [
	// TODO:: add guards
	{ path: '', component: JobQuestionsBuilderListComponent },
	{ path: 'create', component: SubmitJobQuestionGroupComponent },
	{ path: 'update/:id', component: SubmitJobQuestionGroupComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobQuestionsBuilderRoutingModule {}
