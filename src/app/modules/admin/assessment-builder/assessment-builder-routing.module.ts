import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AssessmentFormComponent } from './assessment-form/assessment-form.component';
import { AssessmentsListComponent } from './assessments-list/assessments-list.component';

const routes: Routes = [
	{
		path: '',
		component: AssessmentsListComponent,
	},
	{
		path: 'create',
		component: AssessmentFormComponent,
	},
	{
		path: 'edit/:id',
		component: AssessmentFormComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AssessmentBuilderRoutingModule {}
