import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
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
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{ path: 'survey-builder-list/create', component: SubmitSurveyComponent, canActivate: [SurveyListGuard] },
	{
		path: '',
		children: [
			{
				path: 'survey-builder-list',
				component: SurveyBuilderListComponent,
				canActivate: [SurveyListGuard, NewVersionNavigationGuard],
			},
			{
				path: 'layout',
				component: SurveyBuilderLayoutListComponent,
				canActivate: [SurveyBuilderLayoutListGuard, NewVersionNavigationGuard],
			},
			{
				path: 'theme',
				component: SurveyBuilderThemeListComponent,
				canActivate: [NewVersionNavigationGuard],
			},
		],
	},
	{ path: 'standard', component: StandardSurveyComponent, canActivate: [SurveyListGuard] },
	{ path: 'survey-builder-list/update/:id', component: SubmitSurveyComponent, canActivate: [SurveyListGuard] },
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
