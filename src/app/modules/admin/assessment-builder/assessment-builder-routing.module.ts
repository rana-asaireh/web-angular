import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AssessmentFormComponent } from './assessment-form/assessment-form.component';
import { AssessmentsListComponent } from './assessments-list/assessments-list.component';
import { CreateGuard } from './guards/create.guard';
import { ListGuard } from './guards/list.guard';
import { UpdateGuard } from './guards/update.guard';

const routes: Routes = [
	{
		path: '',
		component: AssessmentsListComponent,
		canActivate: [ListGuard],
	},
	{
		path: 'create',
		component: AssessmentFormComponent,
		canActivate: [CreateGuard],
	},
	{
		path: ':page',
		component: AssessmentsListComponent,
		canActivate: [ListGuard],
	},
	{
		path: 'edit/:id',
		component: AssessmentFormComponent,
		canActivate: [UpdateGuard],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AssessmentBuilderRoutingModule {}
