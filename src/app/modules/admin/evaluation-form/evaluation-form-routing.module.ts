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
import { EvaluationFormThemeListComponent } from './evaluation-form-theme/evaluation-form-theme-list/evaluation-form-theme-list.component';
import { EvaluationFormThemeSubmitComponent } from './evaluation-form-theme/evaluation-form-theme-submit/evaluation-form-theme-submit.component';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{
		path: '',
		component: EvaluationFormWrapperComponent,
		children: [
			{
				path: 'list',
				component: EvaluationFormsListComponent,
				canActivate: [ListGuard, NewVersionNavigationGuard],
			},
			{
				path: 'layout',
				component: EvaluationFormLayoutListComponent,
				canActivate: [EvaluationFormLayoutListGuard, NewVersionNavigationGuard],
			},
			{
				path: 'theme',
				component: EvaluationFormThemeListComponent,
				canActivate: [NewVersionNavigationGuard],
			},
		],
	},
	{ path: 'standard', component: StandardEvaluationComponent, canActivate: [ListGuard] },
	{ path: 'list/create', component: SubmitEvaluationComponent, canActivate: [ListGuard] },
	{ path: 'list/update/:id', component: SubmitEvaluationComponent, canActivate: [ListGuard] },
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
	{
		path: 'theme/create',
		component: EvaluationFormThemeSubmitComponent,
	},
	{
		path: 'theme/update/:id',
		component: EvaluationFormThemeSubmitComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class EvaluationFormRoutingModule {}
