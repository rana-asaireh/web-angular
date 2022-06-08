import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AssessmentSubmissionComponent } from './assessment-submission/assessment-submission.component';

const routes: Routes = [{ path: ':id', component: AssessmentSubmissionComponent }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AssessmentsRoutingModule {}
