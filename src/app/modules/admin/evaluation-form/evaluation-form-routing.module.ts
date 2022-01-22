import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SubmitEvaluationComponent } from './submit-evaluation/submit-evaluation.component';
import { StandardEvaluationComponent } from './standard-evaluation/standard-evaluation.component';
import { ListGuard } from './guards/list.guard';
import { EvaluationFormWrapperComponent } from './evaluation-form-wrapper.component';
import { EvaluationFormsListComponent } from './evaluation-forms-list/evaluation-forms-list.component';
import { EvaluationFormLayoutListComponent } from './evaluation-form-layout-list/evaluation-form-layout-list.component';
import { EvaluationFormLayoutListGuard } from './guards/evaluation-form-layout-list.guard';
import { EvaluationFormLayoutEditorComponent } from './evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-editor.component';
import { EvaluationFormLayoutCreateGuard } from './guards/evaluation-form-layout-create.guard';
import { EvaluationFormLayoutUpdateGuard } from './guards/evaluation-form-layout-update.guard';

const routes: Routes = [
	{
		path: '',
		component: EvaluationFormWrapperComponent,
		children: [
			{
				path: '',
				component: EvaluationFormsListComponent,
				canActivate: [ListGuard],
			},
			{
				path: 'layout',
				component: EvaluationFormLayoutListComponent,
				canActivate: [EvaluationFormLayoutListGuard],
			},
		],
	},
	{ path: 'standard', component: StandardEvaluationComponent, canActivate: [ListGuard] },
	{ path: 'create', component: SubmitEvaluationComponent, canActivate: [ListGuard] },
	{ path: 'update/:id', component: SubmitEvaluationComponent, canActivate: [ListGuard] },
	{
		path: 'layout/create',
		component: EvaluationFormLayoutEditorComponent,
		canActivate: [EvaluationFormLayoutCreateGuard],
	},
	{
		path: 'layout/update/:id',
		component: EvaluationFormLayoutEditorComponent,
		canActivate: [EvaluationFormLayoutUpdateGuard],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class EvaluationFormRoutingModule {}
