import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { SurveyBuilderWrapperComponent } from './survey-builder-wrapper.component';
import { SurveyBuilderListComponent } from './survey-builder-list/survey-builder-list.component';
import { SurveyListGuard } from './guards/list.guard';
import { SurveyBuilderLayoutListComponent } from './survey-builder-layout-list/survey-builder-layout-list.component';
import { SurveyBuilderLayoutListGuard } from './guards/survey-builder-layout-list.guard';
import { SurveyBuilderThemeListComponent } from './survey-theme/survey-builder-theme-list/survey-builder-theme-list.component';
import { SubmitSurveyComponent } from './submit-survey/submit-survey.component';
import { StandardSurveyComponent } from './standard-survey/standard-survey.component';
import { SurveyLayoutEditorComponent } from './survey-builder-layout-list/survey-layout-editor/survey-layout-editor.component';
import { SurveyLayoutCreateGuard } from './guards/survey-layout-create.guard';
import { SurveyThemeSubmitComponent } from './survey-theme/survey-theme-submit/survey-theme-submit.component';

const routes: Routes = [
	{ path: 'create', component: SubmitSurveyComponent, canActivate: [SurveyListGuard] },
	{
		path: '',
		component: SurveyBuilderWrapperComponent,
		children: [
			{
				path: '',
				component: SurveyBuilderListComponent,
				canActivate: [SurveyListGuard],
			},
			{
				path: ':page',
				component: SurveyBuilderListComponent,
				canActivate: [SurveyListGuard],
			},
			{
				path: 'layout',
				component: SurveyBuilderLayoutListComponent,
				canActivate: [SurveyBuilderLayoutListGuard],
			},
			{
				path: 'layout/:page',
				component: SurveyBuilderLayoutListComponent,
				canActivate: [SurveyBuilderLayoutListGuard],
			},
			{
				path: 'theme',
				component: SurveyBuilderThemeListComponent,
			},
			{
				path: 'theme/:page',
				component: SurveyBuilderThemeListComponent,
			},
		],
	},
	{ path: 'standard', component: StandardSurveyComponent, canActivate: [SurveyListGuard] },
	{ path: 'update/:id', component: SubmitSurveyComponent, canActivate: [SurveyListGuard] },
	{
		path: 'layout/create',
		component: SurveyLayoutEditorComponent,
		canActivate: [SurveyLayoutCreateGuard],
	},
	{
		path: 'layout/update/:id',
		component: SurveyLayoutEditorComponent,
		canActivate: [SurveyLayoutCreateGuard],
	},
	{
		path: 'theme/create',
		component: SurveyThemeSubmitComponent,
	},
	{
		path: 'theme/update/:id',
		component: SurveyThemeSubmitComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class SurveyBuilderRoutingModule {}
