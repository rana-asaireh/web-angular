import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedEvaluationSurveyListComponent } from './components/shared-evaluation-survey-list/shared-evaluation-survey-list.component';
import { SharedModule } from '@shared/shared.module';
import { SharedEvaluationSurveyLayoutListComponent } from './components/shared-evaluation-survey-layout-list/shared-evaluation-survey-layout-list.component';
import { SharedEvaluationSurveyThemeListComponent } from './components/shared-evaluation-survey-theme-list/shared-evaluation-survey-theme-list.component';

@NgModule({
	declarations: [
		SharedEvaluationSurveyListComponent,
		SharedEvaluationSurveyLayoutListComponent,
		SharedEvaluationSurveyThemeListComponent,
	],
	imports: [CommonModule, SharedModule],
	exports: [
		SharedEvaluationSurveyListComponent,
		SharedEvaluationSurveyLayoutListComponent,
		SharedEvaluationSurveyThemeListComponent,
	],
})
export class SharedEvaluationSurveyModule {}
